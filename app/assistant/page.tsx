'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronRight,
  FileText,
  Lock,
  Mail,
  Receipt,
  Shield,
  Sparkles,
  UserPlus,
} from 'lucide-react'
import PublicNav from '@/components/marketing/PublicNav'
import PublicFooter from '@/components/marketing/PublicFooter'
import { useTranslation } from '@/lib/i18n/LanguageContext'

const features = [
  { key: 'bookkeeping', icon: Calculator, color: 'from-primary-500 to-primary-600' },
  { key: 'emailReplies', icon: Mail, color: 'from-gold-500 to-gold-600' },
  { key: 'receiptTracking', icon: Receipt, color: 'from-blue-500 to-blue-600' },
  { key: 'taxDocuments', icon: FileText, color: 'from-purple-500 to-purple-600' },
]

const steps = [
  { key: 'step1', number: '01' },
  { key: 'step2', number: '02' },
  { key: 'step3', number: '03' },
]

const statKeys = ['timeSaved', 'accuracy', 'users', 'satisfaction'] as const

export default function AssistantPage() {
  const { t } = useTranslation()

  const privacyPoints: string[] = t('aiAssistant.privacy.points') as any

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-primary-900">
      <PublicNav />

      {/* Breadcrumb */}
      <div className="pt-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <nav className="flex items-center gap-2 text-sm text-gray-400">
            <Link href="/" className="hover:text-white transition-colors">{t('breadcrumbs.home')}</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white font-medium">{t('breadcrumbs.assistant')}</span>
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
            <span className="text-white text-sm font-medium">{t('aiAssistant.comingSoon')}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-display font-bold text-white mb-6 leading-tight">
            {t('aiAssistant.title')}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-200 leading-relaxed max-w-3xl mx-auto">
            {t('aiAssistant.subtitle')}
          </p>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="px-4 sm:px-6 lg:px-8 pb-12">
        <div className="max-w-4xl mx-auto">
          <motion.div
            className="grid grid-cols-2 sm:grid-cols-4 gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {statKeys.map((key) => (
              <div
                key={key}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-5 text-center"
              >
                <p className="text-3xl font-display font-bold text-gold-500 mb-1">
                  {t(`aiAssistant.stats.${key}Value`)}
                </p>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">
                  {t(`aiAssistant.stats.${key}`)}
                </p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Intro */}
      <section className="px-4 sm:px-6 lg:px-8 pb-12">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-white/10 to-white/5 border border-white/15 rounded-3xl p-8 sm:p-10 text-center">
            <BookOpen className="w-12 h-12 text-gold-500 mx-auto mb-4" />
            <p className="text-lg text-gray-200 leading-relaxed">{t('aiAssistant.intro')}</p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="px-4 sm:px-6 lg:px-8 pb-16">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8">
          {features.map((feature, i) => {
            const Icon = feature.icon
            const highlights: string[] = t(`aiAssistant.features.${feature.key}.highlights`) as any
            return (
              <motion.div
                key={feature.key}
                className="bg-gradient-to-br from-white/10 to-white/5 border border-white/15 rounded-3xl overflow-hidden hover:border-gold-500/40 transition-all"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <div className={`h-1.5 bg-gradient-to-r ${feature.color}`} />
                <div className="p-8">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">
                    {t(`aiAssistant.features.${feature.key}.title`)}
                  </h3>
                  <p className="text-gray-300 mb-5 leading-relaxed">
                    {t(`aiAssistant.features.${feature.key}.description`)}
                  </p>
                  <ul className="space-y-2">
                    {Array.isArray(highlights) && highlights.map((item, j) => (
                      <li key={j} className="flex items-start text-sm text-gray-400">
                        <CheckCircle2 className="w-4 h-4 text-primary-500 mr-2 mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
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
            {t('aiAssistant.howItWorks.title')}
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
                  {t(`aiAssistant.howItWorks.${step.key}.title`)}
                </h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {t(`aiAssistant.howItWorks.${step.key}.description`)}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Privacy Section */}
      <section className="px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-4xl mx-auto">
          <motion.div
            className="bg-gradient-to-br from-primary-900/50 to-primary-800/30 border border-primary-500/20 rounded-3xl p-8 sm:p-10"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center gap-3 mb-6">
              <Shield className="w-8 h-8 text-primary-400" />
              <h2 className="text-2xl font-display font-bold text-white">
                {t('aiAssistant.privacy.title')}
              </h2>
            </div>
            <p className="text-gray-300 leading-relaxed mb-6">
              {t('aiAssistant.privacy.description')}
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {Array.isArray(privacyPoints) && privacyPoints.map((point, i) => (
                <div key={i} className="flex items-center gap-3 text-gray-300">
                  <Lock className="w-4 h-4 text-primary-500 shrink-0" />
                  <span className="text-sm">{point}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary-600 to-primary-700">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">
            {t('aiAssistant.cta.title')}
          </h2>
          <p className="text-lg text-white/90 mb-8">{t('aiAssistant.cta.subtitle')}</p>
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-400 to-gold-500 text-navy-900 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-gold-500/50 hover:scale-105 transition-all shadow-xl"
          >
            <UserPlus className="w-5 h-5" />
            {t('aiAssistant.cta.button')}
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  )
}
