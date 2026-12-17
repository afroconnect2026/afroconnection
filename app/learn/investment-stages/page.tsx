'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  ChevronRight,
  DollarSign,
  Globe2,
  Lightbulb,
  Rocket,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Users,
  Zap,
  Target,
} from 'lucide-react'
import PublicNav from '@/components/marketing/PublicNav'
import PublicFooter from '@/components/marketing/PublicFooter'
import { useTranslation } from '@/lib/i18n/LanguageContext'

const stages = [
  { key: 'preSeed', icon: Lightbulb, color: 'from-gray-500 to-gray-600', step: 1 },
  { key: 'seed', icon: Zap, color: 'from-primary-500 to-primary-600', step: 2 },
  { key: 'seriesA', icon: Rocket, color: 'from-blue-500 to-blue-600', step: 3 },
  { key: 'seriesB', icon: TrendingUp, color: 'from-gold-500 to-gold-600', step: 4 },
  { key: 'stageAgnostic', icon: Target, color: 'from-purple-500 to-purple-600', step: 5 },
]

const relatedLinks = [
  { key: 'memberTypes', href: '/learn/member-types', icon: Users },
  { key: 'trendingBusinesses', href: '/learn/trending-businesses', icon: TrendingUp },
  { key: 'globalNetwork', href: '/learn/global-network', icon: Globe2 },
]

export default function InvestmentStagesPage() {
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
            <span className="text-white font-medium">{t('learn.sections.investmentStages')}</span>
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
            <DollarSign className="w-4 h-4 text-gold-500" />
            <span className="text-white text-sm font-medium">{t('learn.sections.investmentStages')}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-display font-bold text-white mb-6 leading-tight">
            {t('investmentStages.title')}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-200 leading-relaxed max-w-3xl mx-auto">
            {t('investmentStages.subtitle')}
          </p>
        </motion.div>
      </section>

      {/* Stages */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-4xl mx-auto space-y-8">
          {stages.map((stage, i) => {
            const Icon = stage.icon
            const isAgnostic = stage.key === 'stageAgnostic'
            return (
              <motion.div
                key={stage.key}
                className="bg-gradient-to-br from-white/10 to-white/5 border border-white/15 rounded-3xl p-8 sm:p-10 relative"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <div className="flex items-start gap-6">
                  <div className="shrink-0">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${stage.color} flex items-center justify-center`}>
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    {!isAgnostic && (
                      <div className="text-center mt-2">
                        <span className="text-xs text-gray-500 font-bold uppercase">{t('labels.step')} {stage.step}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <h2 className="text-2xl font-display font-bold text-white">
                        {t(`investmentStages.${stage.key}.title`)}
                      </h2>
                      {!isAgnostic && (
                        <span className="text-gold-500 font-semibold text-sm bg-gold-500/10 px-3 py-1 rounded-full">
                          {t(`investmentStages.${stage.key}.range`)}
                        </span>
                      )}
                    </div>
                    <p className="text-gray-300 leading-relaxed mb-5">
                      {t(`investmentStages.${stage.key}.description`)}
                    </p>

                    {!isAgnostic ? (
                      <div className="bg-navy-900/40 rounded-xl p-5 mb-5">
                        <h4 className="text-sm font-semibold text-gold-500 uppercase tracking-wider mb-2">
                          {t('labels.whatInvestorsLookFor')}
                        </h4>
                        <p className="text-sm text-gray-400 leading-relaxed">
                          {t(`investmentStages.${stage.key}.whatInvestorsLookFor`)}
                        </p>
                      </div>
                    ) : (
                      <div className="bg-navy-900/40 rounded-xl p-5 mb-5">
                        <h4 className="text-sm font-semibold text-gold-500 uppercase tracking-wider mb-2">
                          {t('labels.whatThisMeans')}
                        </h4>
                        <p className="text-sm text-gray-400 leading-relaxed">
                          {t(`investmentStages.${stage.key}.whatItMeans`)}
                        </p>
                      </div>
                    )}

                    <div className="bg-primary-900/30 border border-primary-500/20 rounded-xl p-5">
                      <h4 className="text-sm font-semibold text-primary-400 uppercase tracking-wider mb-2">
                        {t('labels.realWorldExample')}
                      </h4>
                      <p className="text-sm text-gray-400 leading-relaxed italic">
                        {t(`investmentStages.${stage.key}.example`)}
                      </p>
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
            {t('investmentStages.cta.title')}
          </h2>
          <p className="text-lg text-white/90 mb-8">{t('investmentStages.cta.subtitle')}</p>
          <Link
            href="/auth/register?role=funding"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-400 to-gold-500 text-navy-900 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-gold-500/50 hover:scale-105 transition-all shadow-xl"
          >
            <UserPlus className="w-5 h-5" />
            {t('investmentStages.cta.button')}
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  )
}
