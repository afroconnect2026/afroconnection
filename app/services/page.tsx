'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  FileText,
  Gavel,
  Mail,
  Sparkles,
  Users,
} from 'lucide-react'
import PublicNav from '@/components/marketing/PublicNav'
import PublicFooter from '@/components/marketing/PublicFooter'
import { useTranslation } from '@/lib/i18n/LanguageContext'

const services = [
  {
    key: 'resumeWriting',
    icon: FileText,
    color: 'from-primary-500 to-primary-600',
  },
  {
    key: 'businessPlan',
    icon: Briefcase,
    color: 'from-gold-500 to-gold-600',
  },
  {
    key: 'mentorship',
    icon: Users,
    color: 'from-blue-500 to-blue-600',
  },
  {
    key: 'legalCompliance',
    icon: Gavel,
    color: 'from-purple-500 to-purple-600',
  },
]

const steps = [
  { key: 'step1', number: '01' },
  { key: 'step2', number: '02' },
  { key: 'step3', number: '03' },
]

export default function ServicesPage() {
  const { t } = useTranslation()

  const trustPoints: string[] = t('services.trust.points') as any

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-primary-900">
      <PublicNav />

      {/* Breadcrumb */}
      <div className="pt-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <nav className="flex items-center gap-2 text-sm text-gray-400">
            <Link href="/" className="hover:text-white transition-colors">{t('breadcrumbs.home')}</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white font-medium">{t('breadcrumbs.services')}</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="pt-8 pb-16 px-4 sm:px-6 lg:px-8">
        <motion.div
          className="max-w-4xl mx-auto text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 mb-6">
            <Sparkles className="w-4 h-4 text-gold-500" />
            <span className="text-white text-sm font-medium">{t('services.title')}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-display font-bold text-white mb-6 leading-tight">
            {t('services.title')}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-200 leading-relaxed max-w-3xl mx-auto">
            {t('services.subtitle')}
          </p>
        </motion.div>
      </section>

      {/* Services Grid */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8">
          {services.map((service, i) => {
            const Icon = service.icon
            const features: string[] = t(`services.${service.key}.features`) as any
            return (
              <motion.div
                key={service.key}
                className="bg-gradient-to-br from-white/10 to-white/5 border border-white/15 rounded-3xl overflow-hidden hover:border-gold-500/40 transition-all group"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <div className={`h-1.5 bg-gradient-to-r ${service.color}`} />
                <div className="p-8">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${service.color} flex items-center justify-center mb-6`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">
                    {t(`services.${service.key}.title`)}
                  </h3>
                  <p className="text-gray-300 mb-6 leading-relaxed">
                    {t(`services.${service.key}.description`)}
                  </p>
                  <ul className="space-y-2 mb-6">
                    {Array.isArray(features) && features.map((feature, j) => (
                      <li key={j} className="flex items-start text-sm text-gray-400">
                        <CheckCircle2 className="w-4 h-4 text-primary-500 mr-2 mt-0.5 shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 text-gold-500 font-semibold text-sm">
                    {t('services.comingSoon')}
                  </span>
                </div>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white/5 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold text-white text-center mb-12">
            {t('services.howItWorks.title')}
          </h2>
          <div className="grid sm:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <motion.div
                key={step.key}
                className="text-center relative"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }}
                viewport={{ once: true }}
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center mx-auto mb-5">
                  <span className="text-navy-900 font-display font-bold text-xl">{step.number}</span>
                </div>
                {i < steps.length - 1 && (
                  <div className="hidden sm:block absolute top-8 left-[60%] w-[80%] h-px bg-gradient-to-r from-gold-500/50 to-transparent" />
                )}
                <h3 className="text-lg font-bold text-white mb-2">
                  {t(`services.howItWorks.${step.key}.title`)}
                </h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {t(`services.howItWorks.${step.key}.description`)}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <motion.div
            className="bg-gradient-to-br from-primary-900/50 to-primary-800/30 border border-primary-500/20 rounded-3xl p-8 sm:p-10"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl font-display font-bold text-white mb-6 text-center">
              {t('services.trust.title')}
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {Array.isArray(trustPoints) && trustPoints.map((point, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary-400 mt-0.5 shrink-0" />
                  <span className="text-gray-300">{point}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary-600 to-primary-700">
        <div className="max-w-4xl mx-auto text-center">
          <Mail className="w-12 h-12 text-gold-500 mx-auto mb-6" />
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">
            {t('services.cta.title')}
          </h2>
          <p className="text-lg text-white/90 mb-8">{t('services.cta.subtitle')}</p>
          <Link
            href="/support"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-400 to-gold-500 text-navy-900 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-gold-500/50 hover:scale-105 transition-all shadow-xl"
          >
            {t('services.cta.button')}
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  )
}
