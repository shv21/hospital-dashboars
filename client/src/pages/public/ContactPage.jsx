import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { ORGANIZATION } from '../../data/organizationData';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';

export default function ContactPage() {
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      await api.post('/public/contact', values);
      toast.success('Inquiry submitted. Our team will reach out shortly.');
      reset();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to submit inquiry'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">Contact Us</span>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Get in Touch</h1>
        <p className="mt-2 text-sm text-slate-600">
          Reach out for appointments, corporate health package proposals, home care coordination, or equipment inquiries.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="card-surface p-6 space-y-5">
            <h2 className="text-lg font-semibold text-slate-900">{ORGANIZATION.name}</h2>
            <div className="flex items-start gap-3 text-sm text-slate-600">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
              <span>{ORGANIZATION.address}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <Phone className="h-5 w-5 shrink-0 text-teal-600" />
              <a href={`tel:${ORGANIZATION.phone}`} className="font-medium text-slate-900 hover:text-teal-700">
                {ORGANIZATION.phone}
              </a>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <Mail className="h-5 w-5 shrink-0 text-teal-600" />
              <a href={`mailto:${ORGANIZATION.email}`} className="font-medium text-slate-900 hover:text-teal-700">
                {ORGANIZATION.email}
              </a>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <Clock className="h-5 w-5 shrink-0 text-teal-600" />
              <span>{ORGANIZATION.hours}</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="card-surface p-6 sm:p-8 lg:col-span-7 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Send a Message</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Full Name *</label>
              <input
                {...register('name', { required: 'Full name is required' })}
                className="input-field"
                placeholder="Your full name"
              />
              {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Phone Number *</label>
              <input
                {...register('phone', { required: 'Phone number is required' })}
                className="input-field"
                placeholder="+91-XXXXXXXXXX"
              />
              {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Email *</label>
              <input
                type="email"
                {...register('email', { required: 'Email is required' })}
                className="input-field"
                placeholder="you@example.com"
              />
              {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Inquiry Topic</label>
              <select {...register('topic')} className="input-field">
                <option value="General Enquiry">General Enquiry</option>
                <option value="Online Consultation">Online Consultation</option>
                <option value="Diagnostic Lab">Diagnostic Lab</option>
                <option value="Corporate & Village Package">Corporate & Village Package</option>
                <option value="Medical Equipment">Medical Equipment Sales/Rental</option>
                <option value="Home Care">Home Care Services</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Message *</label>
            <textarea
              rows={4}
              {...register('message', { required: 'Please enter a message' })}
              className="input-field"
              placeholder="How can our healthcare team assist you?"
            />
            {errors.message && <p className="mt-1 text-xs text-rose-600">{errors.message.message}</p>}
          </div>
          <button type="submit" disabled={submitting} className="btn-primary">
            <Send className="h-4 w-4" />
            {submitting ? 'Sending...' : 'Submit Inquiry'}
          </button>
        </form>
      </div>
    </div>
  );
}

