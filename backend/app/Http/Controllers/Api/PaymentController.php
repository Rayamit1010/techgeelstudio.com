<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * One-time payments. Razorpay for INR, Stripe for everything else.
 *
 * Security model:
 *  - Amounts for named packages are set SERVER-SIDE (never trusted from the
 *    client). Custom amounts are bounds-checked.
 *  - Razorpay success is confirmed by HMAC signature; both providers also send
 *    a signature-verified webhook as the source of truth.
 *  - No card data ever touches this server (Razorpay Checkout widget / Stripe
 *    hosted Checkout).
 */
class PaymentController extends Controller
{
    /** Named packages — amounts in the smallest currency unit (paise). */
    private const PACKAGES = [
        'starter' => ['amount' => 1500000, 'currency' => 'INR', 'label' => 'Starter Plan'],   // ₹15,000
        'growth'  => ['amount' => 3500000, 'currency' => 'INR', 'label' => 'Growth Plan'],     // ₹35,000
    ];

    /** Custom-amount bounds, in MAJOR units (e.g. rupees). */
    private const MIN_MAJOR = 500;
    private const MAX_MAJOR = 1000000;

    /** POST /api/payments/create-order */
    public function createOrder(Request $request): JsonResponse
    {
        $data = $request->validate([
            'package'  => 'nullable|string|in:' . implode(',', array_keys(self::PACKAGES)),
            'amount'   => 'nullable|numeric',
            'currency' => 'nullable|string|size:3',
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|max:255',
            'phone'    => 'nullable|string|max:30',
        ]);

        // Resolve amount + currency SERVER-SIDE.
        if (!empty($data['package'])) {
            $pkg      = self::PACKAGES[$data['package']];
            $amount   = $pkg['amount'];
            $currency = $pkg['currency'];
            $label    = $pkg['label'];
        } else {
            $major = (int) round((float) ($data['amount'] ?? 0));
            if ($major < self::MIN_MAJOR || $major > self::MAX_MAJOR) {
                return response()->json([
                    'message' => 'Amount must be between ' . self::MIN_MAJOR . ' and ' . self::MAX_MAJOR . '.',
                ], 422);
            }
            $amount   = $major * 100;
            $currency = strtoupper($data['currency'] ?? 'INR');
            $label    = 'TechGeekStudio Payment';
        }

        $provider = $currency === 'INR' ? 'razorpay' : 'stripe';

        $payment = Payment::create([
            'provider'       => $provider,
            'amount'         => $amount,
            'currency'       => $currency,
            'status'         => 'created',
            'package'        => $data['package'] ?? null,
            'description'    => $label,
            'customer_name'  => strip_tags($data['name']),
            'customer_email' => $data['email'],
            'customer_phone' => $data['phone'] ?? null,
            'meta'           => ['meta_measurement' => \App\Support\MetaMeasurement::fromRequest($request)],
        ]);

        return $provider === 'razorpay'
            ? $this->createRazorpayOrder($payment, $amount, $currency)
            : $this->createStripeSession($payment, $amount, $currency, $label);
    }

    private function createRazorpayOrder(Payment $payment, int $amount, string $currency): JsonResponse
    {
        $keyId     = config('services.razorpay.key_id');
        $keySecret = config('services.razorpay.key_secret');
        if (!$keyId || !$keySecret) {
            $payment->update(['status' => 'failed', 'meta' => ['error' => 'razorpay not configured']]);
            return response()->json(['message' => 'Online payments are not available right now. Please contact us.'], 503);
        }

        try {
            $resp = Http::withBasicAuth($keyId, $keySecret)
                ->asJson()
                ->post('https://api.razorpay.com/v1/orders', [
                    'amount'   => $amount,
                    'currency' => $currency,
                    'receipt'  => 'rcpt_' . $payment->id,
                    'notes'    => ['payment_id' => (string) $payment->id, 'email' => $payment->customer_email],
                ]);

            if (!$resp->successful() || !$resp->json('id')) {
                throw new \RuntimeException('Razorpay order create failed: ' . $resp->body());
            }

            $payment->update(['provider_order_id' => $resp->json('id')]);

            return response()->json([
                'provider'   => 'razorpay',
                'key_id'     => $keyId,
                'order_id'   => $resp->json('id'),
                'amount'     => $amount,
                'currency'   => $currency,
                'payment_id' => $payment->id,
                'name'       => $payment->customer_name,
                'email'      => $payment->customer_email,
                'phone'      => $payment->customer_phone,
            ]);
        } catch (\Throwable $e) {
            Log::error('Razorpay order error', ['payment_id' => $payment->id, 'error' => $e->getMessage()]);
            $payment->update(['status' => 'failed']);
            return response()->json(['message' => 'Could not start the payment. Please try again.'], 502);
        }
    }

    private function createStripeSession(Payment $payment, int $amount, string $currency, string $label): JsonResponse
    {
        $secret = config('services.stripe.secret');
        if (!$secret) {
            $payment->update(['status' => 'failed', 'meta' => ['error' => 'stripe not configured']]);
            return response()->json(['message' => 'Online payments are not available right now. Please contact us.'], 503);
        }

        $frontend = rtrim((string) config('services.frontend.url', 'https://techgeekstudio.com'), '/');

        try {
            $resp = Http::withToken($secret)->asForm()->post('https://api.stripe.com/v1/checkout/sessions', [
                'mode'                                            => 'payment',
                'success_url'                                     => $frontend . '/checkout/success?pid=' . $payment->id,
                'cancel_url'                                      => $frontend . '/checkout?cancelled=1',
                'customer_email'                                  => $payment->customer_email,
                'client_reference_id'                             => (string) $payment->id,
                'line_items[0][quantity]'                         => 1,
                'line_items[0][price_data][currency]'             => strtolower($currency),
                'line_items[0][price_data][unit_amount]'          => $amount,
                'line_items[0][price_data][product_data][name]'   => $label,
                'metadata[payment_id]'                            => (string) $payment->id,
                'payment_intent_data[metadata][payment_id]'       => (string) $payment->id,
            ]);

            if (!$resp->successful() || !$resp->json('id')) {
                throw new \RuntimeException('Stripe session create failed: ' . $resp->body());
            }

            $payment->update(['provider_order_id' => $resp->json('id')]);

            return response()->json([
                'provider'     => 'stripe',
                'checkout_url' => $resp->json('url'),
                'payment_id'   => $payment->id,
            ]);
        } catch (\Throwable $e) {
            Log::error('Stripe session error', ['payment_id' => $payment->id, 'error' => $e->getMessage()]);
            $payment->update(['status' => 'failed']);
            return response()->json(['message' => 'Could not start the payment. Please try again.'], 502);
        }
    }

    /** POST /api/payments/verify — Razorpay client-side confirmation (HMAC). */
    public function verifyRazorpay(Request $request): JsonResponse
    {
        $data = $request->validate([
            'razorpay_order_id'   => 'required|string',
            'razorpay_payment_id' => 'required|string',
            'razorpay_signature'  => 'required|string',
        ]);

        $secret   = config('services.razorpay.key_secret');
        $expected = hash_hmac('sha256', $data['razorpay_order_id'] . '|' . $data['razorpay_payment_id'], (string) $secret);

        if (!$secret || !hash_equals($expected, $data['razorpay_signature'])) {
            return response()->json(['verified' => false, 'message' => 'Signature verification failed.'], 422);
        }

        $payment = Payment::where('provider_order_id', $data['razorpay_order_id'])->first();
        if ($payment) {
            $this->markPaid($payment, $data['razorpay_payment_id']);
        }

        return response()->json(['verified' => true]);
    }

    /** POST /api/payments/webhook/razorpay — source of truth. */
    public function razorpayWebhook(Request $request): JsonResponse
    {
        $secret = config('services.razorpay.webhook_secret');
        $sig    = $request->header('X-Razorpay-Signature', '');
        $body   = $request->getContent();

        if (!$secret || !hash_equals(hash_hmac('sha256', $body, $secret), $sig)) {
            return response()->json(['ok' => false], 400);
        }

        $event   = $request->input('event');
        $entity  = $request->input('payload.payment.entity', $request->input('payload.order.entity', []));
        $orderId = $entity['order_id'] ?? $entity['id'] ?? null;

        if (in_array($event, ['payment.captured', 'order.paid'], true) && $orderId) {
            $payment = Payment::where('provider_order_id', $orderId)->first();
            if ($payment) {
                $this->markPaid($payment, $entity['id'] ?? null);
            }
        }

        return response()->json(['ok' => true]);
    }

    /** POST /api/payments/webhook/stripe — source of truth. */
    public function stripeWebhook(Request $request): JsonResponse
    {
        $secret = config('services.stripe.webhook_secret');
        $header = $request->header('Stripe-Signature', '');
        $body   = $request->getContent();

        if (!$secret || !$this->verifyStripeSignature($body, $header, $secret)) {
            return response()->json(['ok' => false], 400);
        }

        $event = json_decode($body, true);
        $type  = $event['type'] ?? '';
        if (in_array($type, ['checkout.session.completed', 'payment_intent.succeeded'], true)) {
            $obj       = $event['data']['object'] ?? [];
            $paymentId = $obj['metadata']['payment_id'] ?? ($obj['client_reference_id'] ?? null);
            $payment   = $paymentId ? Payment::find($paymentId) : null;
            if ($payment) {
                $this->markPaid($payment, $obj['payment_intent'] ?? ($obj['id'] ?? null));
            }
        }

        return response()->json(['ok' => true]);
    }

    /** Stripe signature: HMAC-SHA256 of "t.payload" with a 5-min tolerance. */
    private function verifyStripeSignature(string $body, string $header, string $secret): bool
    {
        $t = null;
        $v1 = [];
        foreach (explode(',', $header) as $part) {
            [$k, $v] = array_pad(explode('=', trim($part), 2), 2, '');
            if ($k === 't') $t = $v;
            if ($k === 'v1') $v1[] = $v;
        }
        if (!$t || empty($v1) || abs(time() - (int) $t) > 300) {
            return false;
        }
        $expected = hash_hmac('sha256', $t . '.' . $body, $secret);
        foreach ($v1 as $candidate) {
            if (hash_equals($expected, $candidate)) return true;
        }
        return false;
    }

    /** Idempotently mark a payment paid + notify admin and customer once. */
    private function markPaid(Payment $payment, ?string $providerPaymentId): void
    {
        if ($payment->status === 'paid') {
            return; // already processed — webhooks/verify can both fire
        }

        $payment->update([
            'status'              => 'paid',
            'provider_payment_id' => $providerPaymentId,
            'paid_at'             => now(),
        ]);

        try {
            $admin = config('services.admin.email', 'hello@techgeekstudio.com');
            Mail::html(
                '<p>Payment received: <strong>' . e($payment->formattedAmount()) . '</strong> '
                . 'from ' . e($payment->customer_name) . ' (' . e($payment->customer_email) . ') '
                . 'via ' . e($payment->provider) . '.</p><p>Ref #' . $payment->id . '</p>',
                function ($mail) use ($payment, $admin) {
                    $mail->to($admin)->subject('💰 Payment received — ' . $payment->formattedAmount());
                }
            );
        } catch (\Throwable $e) {
            Log::warning('Payment admin notify failed', ['payment_id' => $payment->id, 'error' => $e->getMessage()]);
        }

        // Server-side Meta Purchase event (no-ops unless CAPI is configured).
        try {
            app(\App\Services\MetaCapiService::class)->track('Purchase', [
                'email'       => $payment->customer_email,
                'phone'       => $payment->customer_phone,
                'event_id'    => 'tgs-purchase-' . $payment->id,
                'custom_data' => [
                    'value'    => round($payment->amount / 100, 2),
                    'currency' => $payment->currency,
                ],
            ] + ($payment->meta['meta_measurement'] ?? []));
        } catch (\Throwable $e) {
            Log::warning('Meta CAPI purchase failed', ['payment_id' => $payment->id, 'error' => $e->getMessage()]);
        }
    }

    /** GET /api/payments/{id}/status — frontend poll after redirect. */
    public function status(Payment $payment): JsonResponse
    {
        return response()->json([
            'status'   => $payment->status,
            'amount'   => $payment->amount,
            'currency' => $payment->currency,
            'paid'     => $payment->status === 'paid',
        ]);
    }

    /** GET /api/dashboard/payments — admin list. */
    public function index(Request $request): JsonResponse
    {
        $query = Payment::latest();
        if ($request->status) {
            $query->where('status', $request->status);
        }
        return response()->json($query->paginate(min((int) $request->get('limit', 50), 200)));
    }
}
