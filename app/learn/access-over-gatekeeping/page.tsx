'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  DollarSign,
  Globe2,
  Rocket,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Users,
  Award,
} from 'lucide-react'
import PublicNav from '@/components/marketing/PublicNav'
import PublicFooter from '@/components/marketing/PublicFooter'
import { useTranslation } from '@/lib/i18n/LanguageContext'

const beneficiaries = [
  { key: 'founders', icon: Rocket, color: 'from-primary-500 to-primary-600' },
  { key: 'investors', icon: TrendingUp, color: 'from-gold-500 to-gold-600' },
  { key: 'professionals', icon: Award, color: 'from-blue-500 to-blue-600' },
  { key: 'companies', icon: Building2, color: 'from-purple-500 to-purple-600' },
]

const relatedLinks = [
  { key: 'memberTypes', href: '/learn/member-types', icon: Users },
  { key: 'investmentStages', href: '/learn/investment-stages', icon: DollarSign },
  { key: 'globalNetwork', href: '/learn/global-network', icon: Globe2 },
]

export default function AccessOverGatekeepingPage() {
  const { t } = useTranslation()

  const points: string[] = t('accessOverGatekeeping.whatItMeans.points') as any
  const examples: string[] = t('accessOverGatekeeping.inPractice.examples') as any

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-primary-900">
      <PublicNav />

      {/* Breadcrumb */}
      <div className="pt-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <nav className="flex items-center gap-2 text-sm text-gray-400">
            <Link href="/" className="hover:text-white transition-colors">{t('breadcrumbs.home')}</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/learn" className="hover:text-white transition-colors">{t('breadcrumbs.learn')}</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white font-medium">{t('learn.sections.accessOverGatekeeping')}</span>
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
            <ShieldCheck className="w-4 h-4 text-gold-500" />
            <span className="text-white text-sm font-medium">{t('about.valuesTitle')}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-display font-bold text-white mb-6 leading-tight">
            {t('accessOverGatekeeping.title')}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-200 leading-relaxed max-w-3xl mx-auto">
            {t('accessOverGatekeeping.subtitle')}
          </p>
        </motion.div>
      </section>

      {/* Intro */}
      <section className="px-4 sm:px-6 lg:px-8 pb-12">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-white/10 to-white/5 border border-white/15 rounded-3xl p-8 sm:p-10">
            <p className="text-lg text-gray-200 leading-relaxed">{t('accessOverGatekeeping.intro')}</p>
          </div>
        </div>
      </section>

      {/* What It Means */}
      <section className="px-4 sm:px-6 lg:px-8 pb-16">
        <div className="max-w-4xl mx-auto">
          <motion.div
            className="bg-gradient-to-br from-primary-900/50 to-primary-800/30 border border-primary-500/20 rounded-3xl p-8 sm:p-10"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl font-display font-bold text-white mb-4">
              {t('accessOverGatekeeping.whatItMeans.title')}
            </h2>
            <p className="text-gray-300 leading-relaxed mb-6">
              {t('accessOverGatekeeping.whatItMeans.description')}
            </p>
            <ul className="space-y-3">
              {Array.isArray(points) && points.map((point, i) => (
                <li key={i} className="flex items-start text-gray-300">
                  <CheckCircle2 className="w-5 h-5 text-primary-500 mr-3 mt-0.5 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </section>

      {/* How It Benefits Each Type */}
      <section className="px-4 sm:px-6 lg:px-8 pb-16">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white text-center mb-10">
            {t('accessOverGatekeeping.howItBenefits.title')}
          </h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {beneficiaries.map((b, i) => {
              const Icon = b.icon
              return (
                <motion.div
                  key={b.key}
                  className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-7 hover:bg-white/10 hover:border-gold-500/40 transition-all"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${b.color} flex items-center justify-center mb-4`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    {t(`accessOverGatekeeping.howItBenefits.${b.key}.title`)}
                  </h3>
                  <p className="text-sm text-gray-300 leading-relaxed">
                    {t(`accessOverGatekeeping.howItBenefits.${b.key}.description`)}
                  </p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* In Practice */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white text-center mb-10">
            {t('accessOverGatekeeping.inPractice.title')}
          </h2>
          <div className="space-y-4">
            {Array.isArray(examples) && examples.map((example, i) => (
              <motion.div
                key={i}
                className="bg-white/5 border border-white/10 rounded-xl p-5 flex items-start gap-4"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <Globe2 className="w-5 h-5 text-gold-500 mt-0.5 shrink-0" />
                <p className="text-gray-300 text-sm leading-relaxed">{example}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Related Resources */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-xl font-display font-bold text-white mb-6">{t('learn.relatedResources')}</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {relatedLinks.map((link) => {
              const Icon = link.icon
              return (
                <Link
                  key={link.key}
                  href={link.href}
                  className="group flex items-center gap-4 bg-white/5 border border-white/10 rounded-xl p-5 hover:bg-white/10 hover:border-gold-500/40 transition-all"
                >
                  <Icon className="w-5 h-5 text-gold-500 shrink-0" />
                  <span className="text-sm text-white font-medium group-hover:text-gold-100">{t(`learn.sections.${link.key}`)}</span>
                  <ArrowRight className="w-4 h-4 text-gray-500 ml-auto group-hover:text-gold-500 group-hover:translate-x-1 transition-all" />
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary-600 to-primary-700">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">
            {t('accessOverGatekeeping.cta.title')}
          </h2>
          <p className="text-lg text-white/90 mb-8">{t('accessOverGatekeeping.cta.subtitle')}</p>
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-400 to-gold-500 text-navy-900 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-gold-500/50 hover:scale-105 transition-all shadow-xl"
          >
            <UserPlus className="w-5 h-5" />
            {t('accessOverGatekeeping.cta.button')}
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  )
}
