'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Building2,
  ChevronRight,
  DollarSign,
  Globe2,
  Landmark,
  Lightbulb,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react'
import PublicNav from '@/components/marketing/PublicNav'
import PublicFooter from '@/components/marketing/PublicFooter'
import { useTranslation } from '@/lib/i18n/LanguageContext'

const developments = [
  { key: 'afcfta', icon: Globe2 },
  { key: 'digitalInfrastructure', icon: Lightbulb },
  { key: 'youthDemographics', icon: Users },
  { key: 'startupEcosystem', icon: TrendingUp },
  { key: 'urbanization', icon: Building2 },
  { key: 'regionalBlocs', icon: Landmark },
]

const relatedLinks = [
  { key: 'trendingBusinesses', href: '/learn/trending-businesses', icon: TrendingUp },
  { key: 'investmentStages', href: '/learn/investment-stages', icon: DollarSign },
  { key: 'accessOverGatekeeping', href: '/learn/access-over-gatekeeping', icon: ShieldCheck },
]

export default function EconomicDevelopmentsPage() {
  const { t } = useTranslation()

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
            <span className="text-white font-medium">{t('learn.sections.economicDevelopments')}</span>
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
            <Lightbulb className="w-4 h-4 text-gold-500" />
            <span className="text-white text-sm font-medium">{t('learn.sections.economicDevelopments')}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-display font-bold text-white mb-6 leading-tight">
            {t('economicDevelopments.title')}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-200 leading-relaxed max-w-3xl mx-auto">
            {t('economicDevelopments.subtitle')}
          </p>
        </motion.div>
      </section>

      {/* Developments */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-4xl mx-auto space-y-6">
          {developments.map((dev, i) => {
            const Icon = dev.icon
            return (
              <motion.div
                key={dev.key}
                className="bg-gradient-to-br from-white/10 to-white/5 border border-white/15 rounded-3xl p-8 hover:border-gold-500/40 transition-all"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                viewport={{ once: true }}
              >
                <div className="flex items-start gap-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-3">{t(`economicDevelopments.items.${dev.key}.title`)}</h3>
                    <p className="text-gray-300 leading-relaxed mb-4">{t(`economicDevelopments.items.${dev.key}.description`)}</p>
                    <div className="bg-navy-900/40 border border-gold-500/20 rounded-lg px-4 py-2 inline-block">
                      <p className="text-sm font-semibold text-gold-500">{t(`economicDevelopments.items.${dev.key}.impact`)}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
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
            {t('economicDevelopments.cta.title')}
          </h2>
          <p className="text-lg text-white/90 mb-8">
            {t('economicDevelopments.cta.subtitle')}
          </p>
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-400 to-gold-500 text-navy-900 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-gold-500/50 hover:scale-105 transition-all shadow-xl"
          >
            <UserPlus className="w-5 h-5" />
            {t('economicDevelopments.cta.button')}
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  )
}
