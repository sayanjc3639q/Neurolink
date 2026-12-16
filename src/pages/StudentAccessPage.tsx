import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { submitStudentRequest } from '../lib/topicsApi';

interface CountryOption {
  name: string;
  flag: string;
  code: string;
}

const FALLBACK_COUNTRIES: CountryOption[] = [
  { name: 'India', flag: '🇮🇳', code: 'IN' },
  { name: 'United States', flag: '🇺🇸', code: 'US' },
  { name: 'United Kingdom', flag: '🇬🇧', code: 'GB' },
  { name: 'Canada', flag: '🇨🇦', code: 'CA' },
  { name: 'Germany', flag: '🇩🇪', code: 'DE' },
  { name: 'Australia', flag: '🇦🇺', code: 'AU' },
];

export default function StudentAccessPage() {
  const [countries, setCountries] = useState<CountryOption[]>(FALLBACK_COUNTRIES);
  const [selectedRegion, setSelectedRegion] = useState<string>('🇮🇳 India');
  const [selectedCountryName, setSelectedCountryName] = useState<string>('India');
  const [institutes, setInstitutes] = useState<string[]>([]);
  const [loadingInstitutes, setLoadingInstitutes] = useState(false);
  const [selectedInstitute, setSelectedInstitute] = useState<string>('');
  const [customInstitute, setCustomInstitute] = useState<string>('');

  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    fetch('https://restcountries.com/v3.1/all?fields=name,flag,cca2')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const formatted: CountryOption[] = data
            .map((c: any) => ({
              name: c.name?.common || '',
              flag: c.flag || '',
              code: c.cca2 || '',
            }))
            .filter((c) => c.name)
            .sort((a, b) => a.name.localeCompare(b.name));
          if (formatted.length > 0) setCountries(formatted);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedCountryName) return;
    setLoadingInstitutes(true);
    setInstitutes([]);
    setSelectedInstitute('');

    fetch(`https://universities.hipolabs.com/search?country=${encodeURIComponent(selectedCountryName)}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const names = Array.from(new Set(data.map((u: any) => u.name).filter(Boolean))) as string[];
          names.sort((a, b) => a.localeCompare(b));
          setInstitutes(names.slice(0, 150));
        }
      })
      .catch(() => setInstitutes([]))
      .finally(() => setLoadingInstitutes(false));
  }, [selectedCountryName]);

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalInstitute =
      selectedInstitute === '__other__' || institutes.length === 0
        ? customInstitute.trim()
        : selectedInstitute.trim();

    if (!studentName.trim() || !studentEmail.trim() || !finalInstitute || !message.trim()) {
      setFormError('Please fill in your name, email, institute, and message.');
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      await submitStudentRequest({
        name: studentName.trim(),
        email: studentEmail.trim(),
        region: selectedRegion,
        institute: finalInstitute,
        message: message.trim(),
      });
      setSubmittedSuccess(true);
      setStudentName('');
      setStudentEmail('');
      setCustomInstitute('');
      setMessage('');
    } catch (err: any) {
      setFormError(err.message || 'Could not submit your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-6 font-sans space-y-4 text-xs">
      <div>
        <Link to="/login" className="underline text-biro hover:text-[#CC0000] text-xs font-semibold">
          &larr; Back to Sign In
        </Link>
      </div>

      <div className="border border-[#99B3D6] bg-paper">
        <div className="bg-[#FFF2CC] border-b border-[#99B3D6] px-3 py-1.5 font-bold text-[#111111] uppercase tracking-wider text-[11px]">
          Student Without an Institutional Email? Request Access
        </div>

        <div className="p-5 space-y-4">
          <p className="text-[12px] text-pencil leading-relaxed">
            If you are a student and your university does not provide an institutional email address, fill out this form and our team will verify and grant you access.
          </p>

          {submittedSuccess && (
            <div className="p-3 bg-[#FFFFEE] border-2 border-[#008000] text-[#008000] font-bold text-xs">
              Request submitted! Our team will reply you soon.
            </div>
          )}

          {formError && (
            <div className="p-2.5 bg-[#FFF5F5] border border-[#CC0000] text-[#CC0000] text-xs">
              {formError}
            </div>
          )}

          <form onSubmit={handleStudentSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-[11px] text-ink mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full p-2 border border-[#99B3D6] bg-paper text-ink text-xs focus:outline-none focus:border-biro"
                />
              </div>
              <div>
                <label className="block font-bold text-[11px] text-ink mb-1">Personal Email *</label>
                <input
                  type="email"
                  required
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  className="w-full p-2 border border-[#99B3D6] bg-paper text-ink text-xs focus:outline-none focus:border-biro"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-[11px] text-ink mb-1">Region (Country) *</label>
                <select
                  value={selectedCountryName}
                  onChange={(e) => {
                    const c = countries.find((x) => x.name === e.target.value);
                    setSelectedCountryName(e.target.value);
                    setSelectedRegion(c ? `${c.flag} ${c.name}` : e.target.value);
                  }}
                  className="w-full p-2 border border-[#99B3D6] bg-paper text-ink text-xs focus:outline-none focus:border-biro"
                >
                  {countries.map((c) => (
                    <option key={c.code || c.name} value={c.name}>
                      {c.flag} {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-[11px] text-ink mb-1">
                  Institute / University * {loadingInstitutes && <span className="text-pencil font-normal">(Loading...)</span>}
                </label>
                {institutes.length > 0 ? (
                  <select
                    value={selectedInstitute}
                    onChange={(e) => setSelectedInstitute(e.target.value)}
                    required
                    className="w-full p-2 border border-[#99B3D6] bg-paper text-ink text-xs focus:outline-none focus:border-biro"
                  >
                    <option value="">-- Select your institute --</option>
                    {institutes.map((inst) => (
                      <option key={inst} value={inst}>
                        {inst}
                      </option>
                    ))}
                    <option value="__other__">Other (Enter manually)</option>
                  </select>
                ) : (
                  <input
                    type="text"
                    required
                    value={customInstitute}
                    onChange={(e) => setCustomInstitute(e.target.value)}
                    placeholder="Enter your university / institute name"
                    className="w-full p-2 border border-[#99B3D6] bg-paper text-ink text-xs focus:outline-none focus:border-biro"
                  />
                )}
              </div>
            </div>

            {selectedInstitute === '__other__' && institutes.length > 0 && (
              <div>
                <label className="block font-bold text-[11px] text-ink mb-1">Enter Institute Name *</label>
                <input
                  type="text"
                  required
                  value={customInstitute}
                  onChange={(e) => setCustomInstitute(e.target.value)}
                  placeholder="Enter your university / institute name"
                  className="w-full p-2 border border-[#99B3D6] bg-paper text-ink text-xs focus:outline-none focus:border-biro"
                />
              </div>
            )}

            <div>
              <label className="block font-bold text-[11px] text-ink mb-1">Message *</label>
              <textarea
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Briefly mention your course/department and why you need access..."
                className="w-full p-2 border border-[#99B3D6] bg-paper text-ink text-xs focus:outline-none focus:border-biro"
              />
            </div>

            <div className="text-right">
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-1.5 bg-[#003399] text-white font-bold text-xs hover:opacity-90 disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
