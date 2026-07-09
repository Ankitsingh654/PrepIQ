import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

const Contact: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.email && formData.message) {
      setSubmitted(true);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />
      
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight sm:text-5xl">
            Get in Touch
          </h1>
          <p className="mt-4 text-xl text-slate-600">
            Have questions about study plans, syllabus coverage, or billing? We are here to help.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-16">
          {/* Info Side */}
          <div className="space-y-8 bg-white border border-slate-200 p-8 rounded-2xl">
            <h3 className="text-xl font-bold text-slate-900 mb-6">Contact Information</h3>
            
            <div className="flex items-start space-x-4">
              <Mail className="w-6 h-6 text-primary-600 shrink-0" />
              <div>
                <h4 className="font-semibold text-slate-900">Email Support</h4>
                <p className="text-slate-600 text-sm mt-1">support@prepiq.in</p>
                <p className="text-slate-400 text-xs mt-0.5">Response within 24 hours</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <Phone className="w-6 h-6 text-primary-600 shrink-0" />
              <div>
                <h4 className="font-semibold text-slate-900">Phone Support</h4>
                <p className="text-slate-600 text-sm mt-1">+91 (800) 555-0199</p>
                <p className="text-slate-400 text-xs mt-0.5">Mon - Sat, 9 AM - 6 PM</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <MapPin className="w-6 h-6 text-primary-600 shrink-0" />
              <div>
                <h4 className="font-semibold text-slate-900">Headquarters</h4>
                <p className="text-slate-600 text-sm mt-1">
                  Sector 62, Electronic City,
                  <br />Noida, Uttar Pradesh - 201301
                </p>
              </div>
            </div>
          </div>

          {/* Form Side */}
          <div className="lg:col-span-2 bg-white border border-slate-200 p-8 rounded-2xl">
            <h3 className="text-xl font-bold text-slate-900 mb-6">Send Us a Message</h3>
            
            {submitted ? (
              <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-6 rounded-xl text-center">
                <h4 className="text-lg font-bold mb-2">Message Sent Successfully!</h4>
                <p className="text-sm">
                  Thank you for reaching out, {formData.name}. Our support team will get back to you shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Your Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="John Doe"
                      className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="john@example.com"
                      className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">How can we help?</label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Describe your issue or question..."
                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-lg shadow-md shadow-primary-100 transition-all inline-flex items-center justify-center space-x-2"
                >
                  <span>Send Message</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Contact;
