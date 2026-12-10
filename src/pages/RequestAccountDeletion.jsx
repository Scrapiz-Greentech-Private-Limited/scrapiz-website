import { Helmet } from 'react-helmet';
import { Mail, Shield, Clock, FileText, CheckCircle2, AlertCircle } from 'lucide-react';

export default function RequestAccountDeletion() {
  return (
    <>
      <Helmet>
        <title>Account Deletion Policy - Scrapiz</title>
        <meta
          name="description"
          content="Request permanent deletion of your Scrapiz partner, vendor, or user account under GDPR laws. Contact support@scrapiz.in or organization@scrapiz.in."
        />
        <link rel="canonical" href="https://www.scrapiz.in/delete-account" />
      </Helmet>

      <div className="bg-gray-50 min-h-screen pt-28 pb-16">
        <div className="container mx-auto px-4 max-w-3xl">
          
          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-800 text-xs font-semibold mb-3">
              <Shield className="w-3.5 h-3.5" />
              <span>GDPR Article 17 Compliant</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 font-league">
              Account Deletion Request
            </h1>
            <p className="mt-3 text-base text-gray-600 max-w-xl mx-auto">
              In accordance with GDPR data protection laws, you can request the permanent deletion of your Scrapiz account and associated personal data.
            </p>
          </div>

          <div className="space-y-6">

            {/* How to Request Deletion via Email */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                <Mail className="w-5 h-5 text-green-600" />
                How to Request Account Deletion
              </h2>
              <p className="text-sm text-gray-600 mb-6">
                Account deletion is handled directly by our compliance team via email verification. Please send an email from your registered email address to the designated address below:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Vendors / Partners */}
                <div className="p-5 rounded-xl border-2 border-green-200 bg-green-50/50 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-green-800 block mb-1">
                      For Vendors &amp; Partners
                    </span>
                    <h3 className="font-semibold text-gray-900 text-base mb-2">
                      Partner Account Deletion
                    </h3>
                    <p className="text-xs text-gray-600 mb-4 leading-relaxed">
                      If you created an account as a pickup partner, scrap dealer, or vendor, please email our organization team:
                    </p>
                    <div className="bg-white p-3 rounded-lg border border-green-200 mb-4 text-xs space-y-1">
                      <p><strong>To:</strong> <a href="mailto:organization@scrapiz.in" className="text-green-700 underline font-medium">organization@scrapiz.in</a></p>
                      <p><strong>Subject:</strong> Partner Account Deletion Request</p>
                      <p className="text-gray-500 pt-1 text-[11px]">Include: Business name, registered phone number, and partner ID.</p>
                    </div>
                  </div>
                  <a
                    href="mailto:organization@scrapiz.in?subject=Partner%20Account%20Deletion%20Request&body=Hello%20Scrapiz%20Team,%0A%0AI%20would%20like%20to%20request%20the%20deletion%20of%20my%20partner%20account.%0A%0ABusiness/Partner%20Name:%20%0ARegistered%20Phone:%20%0ARegistered%20Email:%20%0APartner%20ID%20(if%20any):%20"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-green-600 hover:bg-green-700 text-white font-medium text-xs transition"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Email organization@scrapiz.in</span>
                  </a>
                </div>

                {/* Regular Users / Customers */}
                <div className="p-5 rounded-xl border border-gray-200 bg-gray-50 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-600 block mb-1">
                      For Users &amp; Customers
                    </span>
                    <h3 className="font-semibold text-gray-900 text-base mb-2">
                      User Account Deletion
                    </h3>
                    <p className="text-xs text-gray-600 mb-4 leading-relaxed">
                      If you registered as a customer to sell scrap or book pickups, please email our support team:
                    </p>
                    <div className="bg-white p-3 rounded-lg border border-gray-200 mb-4 text-xs space-y-1">
                      <p><strong>To:</strong> <a href="mailto:support@scrapiz.in" className="text-green-700 underline font-medium">support@scrapiz.in</a></p>
                      <p><strong>Subject:</strong> User Account Deletion Request</p>
                      <p className="text-gray-500 pt-1 text-[11px]">Include: Full name and registered mobile phone number.</p>
                    </div>
                  </div>
                  <a
                    href="mailto:support@scrapiz.in?subject=User%20Account%20Deletion%20Request&body=Hello%20Scrapiz%20Team,%0A%0AI%20would%20like%20to%20request%20the%20deletion%20of%20my%20Scrapiz%20account.%0A%0AFull%20Name:%20%0ARegistered%20Phone:%20%0ARegistered%20Email:%20"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gray-800 hover:bg-gray-900 text-white font-medium text-xs transition"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Email support@scrapiz.in</span>
                  </a>
                </div>

              </div>
            </div>

            {/* What Gets Deleted vs Retained */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-5">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-green-600" />
                Data Deletion &amp; Retention Policy
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                Under GDPR principles, we respect your right to erasure. When your account is deleted, your personal data is permanently removed, subject to statutory legal and operational record-keeping exceptions.
              </p>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-green-50 border border-green-200">
                  <h3 className="font-semibold text-green-900 text-sm flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    Records That Are Permanently Deleted
                  </h3>
                  <ul className="text-xs text-gray-700 space-y-1.5 list-disc list-inside">
                    <li>Personal profile data (name, email address, mobile number)</li>
                    <li>Account authentication credentials and login tokens</li>
                    <li>KYC and identity documents uploaded by users or vendors</li>
                    <li>Saved pickup addresses and location coordinates</li>
                    <li>Marketing subscriptions, notification tokens, and device identifiers</li>
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                  <h3 className="font-semibold text-amber-900 text-sm flex items-center gap-2 mb-2">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    Statutory Exceptions Retained (Not Deleted)
                  </h3>
                  <ul className="text-xs text-gray-700 space-y-2 list-disc list-inside">
                    <li>
                      <strong>Transactional Records:</strong> Financial entries, invoices, GST documentation, and payout records are legally retained to comply with taxation, accounting, and statutory requirements.
                    </li>
                    <li>
                      <strong>Assignments Done by Vendor:</strong> Completed pickup logs, manifests, and fulfillment history executed by vendors are retained for operational verification, platform audit, and dispute resolution. Personal contact details are decoupled from assignment records.
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-blue-100 text-blue-700 shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Fulfillment Timeline: Up to 10 Business Days
                  </h2>
                  <p className="mt-1 text-sm text-gray-600 leading-relaxed">
                    The deletion request and fulfillment process takes <strong>up to 10 business days</strong>. During this period, our team verifies the authenticity of the request, confirms no active pickups or pending financial settlements exist, and systematically purges your personal records from our databases.
                  </p>
                  <p className="mt-2 text-xs text-gray-500">
                    You will receive a confirmation email once the deletion process is finalized.
                  </p>
                </div>
              </div>
            </div>

            {/* Inquiries & Support */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 shadow-sm text-center">
              <h2 className="text-lg font-bold text-gray-900 mb-2">
                Further Inquiries
              </h2>
              <p className="text-sm text-gray-600 mb-4 max-w-md mx-auto">
                If you have questions regarding your data privacy, ongoing requests, or need assistance, contact us:
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
                <a
                  href="mailto:support@scrapiz.in"
                  className="text-green-600 hover:underline font-semibold"
                >
                  support@scrapiz.in
                </a>
                <span className="text-gray-300">•</span>
                <a
                  href="mailto:organization@scrapiz.in"
                  className="text-green-600 hover:underline font-semibold"
                >
                  organization@scrapiz.in
                </a>
                <span className="text-gray-300">•</span>
                <a
                  href="tel:+918828700630"
                  className="text-gray-700 hover:text-gray-900 font-medium"
                >
                  +91 8828700630
                </a>
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
