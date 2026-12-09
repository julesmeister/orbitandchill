"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { BRAND } from '@/config/brand';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission here
    alert('Thank you for your message! We\'ll get back to you soon.');
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw]">
      <div className="min-h-screen bg-background-primary-default">
        {/* Header */}
        <section className="px-[5%] py-16">
          <div className="text-center">
            <h1 className=" text-5xl md:text-6xl font-bold text-text-primary mb-6">Get in Touch</h1>
            <p className=" text-xl text-text-secondary">
              Have questions about astrology or need help with our platform? We&apos;d love to hear from you.
            </p>
          </div>
        </section>

        <div className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw]">
          <section className="px-6 md:px-12 lg:px-20 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 border border-separator-border">
              {/* Contact Form */}
              <div className="p-10 border-r border-separator-border" style={{ backgroundColor: 'var(--color-brand-sky)' }}>
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-10 h-10 bg-text-primary flex items-center justify-center">
                    <svg className="w-5 h-5 text-text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h2 className=" text-2xl font-bold text-text-primary">Send us a Message</h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-text-primary mb-2">
                        Name *
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-separator-border bg-background-primary-default text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-border-focus-ring transition-colors rounded-xl"
                        placeholder="Your full name"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-text-primary mb-2">
                        Email *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-separator-border bg-background-primary-default text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-border-focus-ring transition-colors rounded-xl"
                        placeholder="your@email.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="subject" className="block text-sm font-medium text-text-primary mb-2">
                      Subject *
                    </label>
                    <select
                      id="subject"
                      name="subject"
                      required
                      value={formData.subject}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-separator-border bg-background-primary-default text-text-primary focus:outline-none focus:border-border-focus-ring transition-colors rounded-xl"
                    >
                      <option value="">Select a topic</option>
                      <option value="general">General Question</option>
                      <option value="technical">Technical Support</option>
                      <option value="astrology">Astrology Question</option>
                      <option value="feature">Feature Request</option>
                      <option value="bug">Bug Report</option>
                      <option value="partnership">Partnership Inquiry</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-text-primary mb-2">
                      Message *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={6}
                      value={formData.message}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-separator-border bg-background-primary-default text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-border-focus-ring transition-colors rounded-xl"
                      placeholder="Tell us how we can help you..."
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-accent-600 text-text-white py-4 px-8 border border-separator-border font-semibold transition-all duration-300 flex items-center justify-center space-x-2 rounded-xl"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                    <span>Send Message</span>
                  </button>
                </form>
              </div>

              {/* Contact Information */}
              <div className="p-10" style={{ backgroundColor: 'var(--color-brand-yellow)' }}>
                <div className="space-y-8">
                  {/* Quick Contact */}
                  <div>
                    <div className=" text-2xl font-bold text-text-primary mb-6">Quick Contact</div>
                    <div className="space-y-4">
                      <div className="flex items-start space-x-4">
                        <div className="w-10 h-10 bg-text-primary flex items-center justify-center">
                          <svg className="w-5 h-5 text-text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div>
                          <div className=" font-semibold text-text-primary">Email Support</div>
                          <p className=" text-text-secondary">{BRAND.email}</p>
                          <p className=" text-sm text-text-tertiary">We typically respond within 24 hours</p>
                        </div>
                      </div>

                      <div className="flex items-start space-x-4">
                        <div className="w-10 h-10 bg-text-primary flex items-center justify-center">
                          <svg className="w-5 h-5 text-text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                          </svg>
                        </div>
                        <div>
                          <div className=" font-semibold text-text-primary">Community Forum</div>
                          <p className=" text-text-secondary">Join our discussions</p>
                          <Link href="/discussions" className=" text-sm text-text-primary hover:text-text-secondary font-medium">
                            Visit Discussions →
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* FAQ Section */}
                  <div className="bg-background-primary-default border border-separator-border p-6 rounded-2xl">
                    <div className=" text-xl font-bold text-text-primary mb-4">Quick Answers</div>
                    <div className="space-y-3">
                      <div>
                        <div className=" font-semibold text-text-primary text-sm mb-1">Is {BRAND.name} free to use?</div>
                        <p className=" text-xs text-text-secondary">Yes! Our core features including natal chart generation are completely free.</p>
                      </div>
                      
                      <div>
                        <div className=" font-semibold text-text-primary text-sm mb-1">How accurate are the calculations?</div>
                        <p className=" text-xs text-text-secondary">We use astronomy-engine for professional-grade precision (±1 arcminute).</p>
                      </div>
                      
                      <div>
                        <div className=" font-semibold text-text-primary text-sm mb-1">Do I need to create an account?</div>
                        <p className=" text-xs text-text-secondary">No account required! Your data is automatically saved in your browser.</p>
                      </div>
                    </div>
                    
                    {/* Internal Links Section */}
                    <div className="mt-8 p-4 bg-background-secondary-default border border-separator-border rounded-lg">
                      <div className=" text-lg font-bold text-text-primary mb-4">Helpful Resources</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Link href="/learning-center" className="text-sm text-accent-600 hover:text-accent-800 transition-colors">
                          📚 Learning Center
                        </Link>
                        <Link href="/guides" className="text-sm text-accent-600 hover:text-accent-800 transition-colors">
                          📖 Astrology Guides
                        </Link>
                        <Link href="/discussions" className="text-sm text-accent-600 hover:text-accent-800 transition-colors">
                          💬 Community Forum
                        </Link>
                        <Link href="/privacy" className="text-sm text-accent-600 hover:text-accent-800 transition-colors">
                          🔒 Privacy Policy
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}