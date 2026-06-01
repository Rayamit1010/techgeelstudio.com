TechGeekStudio — New Lead Alert
================================

You have a new enquiry from the website.

Name:    {{ $lead->name }}
Email:   {{ $lead->email }}
Phone:   {{ $lead->phone ?: 'Not provided' }}
Company: {{ $lead->company ?: 'Not provided' }}

Service Interest: {{ $lead->service_interest ?: 'Not specified' }}
Budget:           {{ $lead->budget_range ?: 'Not specified' }}

Message:
{{ $lead->message ?: 'No message provided.' }}

Source: {{ $lead->source_page ?: 'Direct visit' }}
Received: {{ now()->setTimezone('Asia/Kolkata')->format('d M Y, h:i A') }} IST

--
View in Dashboard: {{ config('services.frontend.url', 'https://techgeekstudio.com') }}/dashboard/leads

TechGeekStudio CRM — this is an automated notification.
