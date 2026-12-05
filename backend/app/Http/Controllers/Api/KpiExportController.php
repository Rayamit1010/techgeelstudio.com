<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Carbon;

/**
 * Daily lead and pipeline totals by channel, as CSV, for a Looker Studio
 * dashboard (via Google Sheets IMPORTDATA or a CSV connector).
 *
 * Aggregates only: no names, emails, phones or messages ever leave through
 * this endpoint. It is disabled (404) until KPI_EXPORT_TOKEN is set, and the
 * token is compared in constant time.
 *
 * Rows are lead cohorts: a lead counts on the day it arrived, and the stage
 * columns say how far that day's leads have progressed by now. Revenue is the
 * deal value of those leads that were won.
 */
class KpiExportController extends Controller
{
    /** Stages at or beyond each pipeline step. */
    private const QUALIFIED = ['qualified', 'meeting_booked', 'proposal_sent', 'negotiation', 'won'];
    private const MEETING   = ['meeting_booked', 'proposal_sent', 'negotiation', 'won'];
    private const PROPOSAL  = ['proposal_sent', 'negotiation', 'won'];

    public const COLUMNS = ['date', 'channel', 'leads', 'qualified_leads', 'meetings', 'proposals', 'won', 'lost', 'revenue_won_inr', 'avg_lead_score'];

    public function __invoke(Request $request): Response
    {
        $token = (string) config('services.kpi_export.token');
        if ($token === '' || ! hash_equals($token, (string) $request->query('token', ''))) {
            abort(404);
        }

        $currencyExport = $request->query('schema') === '2';
        $days = max(1, min(730, (int) $request->query('days', 365)));
        $tz   = 'Asia/Kolkata';
        $from = Carbon::now($tz)->subDays($days - 1)->startOfDay();

        $rows = [];
        Lead::prospects()
            ->where('created_at', '>=', $from->copy()->utc())
            ->select(['created_at', 'channel', 'status', 'score', 'deal_value', 'deal_currency'])
            ->orderBy('created_at')
            ->chunk(500, function ($leads) use (&$rows, $tz) {
                foreach ($leads as $lead) {
                    $date    = $lead->created_at->copy()->setTimezone($tz)->toDateString();
                    $channel = $lead->channel ?: 'unknown';
                    $key     = "{$date}|{$channel}";
                    $row     = &$rows[$key];
                    $row ??= ['date' => $date, 'channel' => $channel, 'leads' => 0, 'qualified' => 0, 'meetings' => 0,
                              'proposals' => 0, 'won' => 0, 'lost' => 0, 'inr' => 0.0, 'usd' => 0.0, 'unclassified' => 0.0, 'score_total' => 0];
                    $status = $lead->status === 'converted' ? 'won' : $lead->status;
                    $row['leads']++;
                    $row['qualified'] += (int) in_array($status, self::QUALIFIED, true);
                    $row['meetings']  += (int) in_array($status, self::MEETING, true);
                    $row['proposals'] += (int) in_array($status, self::PROPOSAL, true);
                    $row['won']       += (int) ($status === 'won');
                    $row['lost']      += (int) ($status === 'lost');
                    if ($status === 'won' && $lead->deal_value !== null) {
                        $bucket = match ($lead->deal_currency) {
                            'INR' => 'inr',
                            'USD' => 'usd',
                            default => 'unclassified',
                        };
                        $row[$bucket] += (float) $lead->deal_value;
                    }
                    $row['score_total'] += (int) $lead->score;
                    unset($row);
                }
            });

        $out = fopen('php://temp', 'r+');
        // ?header=0 omits the header row, for a Google Sheet that keeps fixed
        // headers in row 1 so Looker Studio can read the fields before any data.
        if ($request->query('header') !== '0') {
            fputcsv($out, $currencyExport ? [...self::COLUMNS, 'revenue_won_usd', 'revenue_won_unclassified'] : self::COLUMNS);
        }
        foreach ($rows as $r) {
            fputcsv($out, [
                $r['date'], $r['channel'], $r['leads'], $r['qualified'], $r['meetings'], $r['proposals'],
                $r['won'], $r['lost'], round($r['inr'] + ($currencyExport ? 0 : $r['unclassified']), 2), round($r['score_total'] / max(1, $r['leads']), 1),
                ...($currencyExport ? [round($r['usd'], 2), round($r['unclassified'], 2)] : []),
            ]);
        }
        rewind($out);
        $csv = stream_get_contents($out);
        fclose($out);

        return response($csv, 200, [
            'Content-Type'  => 'text/csv; charset=UTF-8',
            'Cache-Control' => 'no-store',
            'X-Robots-Tag'  => 'noindex',
        ]);
    }
}
