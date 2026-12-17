'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  DollarSign,
  Globe2,
  GraduationCap,
  Lightbulb,
  Rocket,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react'
import PublicNav from '@/components/marketing/PublicNav'
import PublicFooter from '@/components/marketing/PublicFooter'
import { useTranslation } from '@/lib/i18n/LanguageContext'

const sections = [
  {
    key: 'memberTypes',
    icon: Users,
    color: 'from-primary-500 to-primary-600',
    href: '/learn/member-types',
  },
  {
    key: 'investmentStages',
    icon: DollarSign,
    color: 'from-gold-500 to-gold-600',
    href: '/learn/investment-stages',
  },
  {
    key: 'globalNetwork',
    icon: Globe2,
    color: 'from-blue-500 to-blue-600',
    href: '/learn/global-network',
  },
  {
    key: 'accessOverGatekeeping',
    icon: ShieldCheck,
    color: 'from-purple-500 to-purple-600',
    href: '/learn/access-over-gatekeeping',
  },
  {
    key: 'trendingBusinesses',
    icon: TrendingUp,
    color: 'from-orange-500 to-orange-600',
    href: '/learn/trending-businesses',
  },
  {
    key: 'economicDevelopments',
    icon: Lightbulb,
    color: 'from-teal-500 to-teal-600',
    href: '/learn/economic-developments',
  },
]

const stats = [
  { key: 'guides', value: '6' },
  { key: 'memberCategories', value: '4' },
  { key: 'regions', value: '4' },
  { key: 'sectors', value: '6' },
]

export default function LearnPage() {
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
            <span className="text-white font-medium">{t('breadcrumbs.learn')}</span>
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
            <GraduationCap className="w-4 h-4 text-gold-500" />
            <span className="text-white text-sm font-medium">{t('learn.title')}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-display font-bold text-white mb-6 leading-tight">
            {t('learn.title')}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-200 leading-relaxed max-w-3xl mx-auto">
            {t('learn.subtitle')}
          </p>
        </motion.div>
      </section>

      {/* Stats Banner */}
      <section className="px-4 sm:px-6 lg:px-8 pb-12">
        <div className="max-w-4xl mx-auto">
          <motion.div
            className="grid grid-cols-2 sm:grid-cols-4 gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {stats.map((stat) => (
              <div
                key={stat.key}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-5 text-center"
              >
                <p className="text-3xl font-display font-bold text-gold-500 mb-1">{stat.value}</p>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">{t(`learn.stats.${stat.key}`)}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Sections Grid */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sections.map((section, i) => {
            const Icon = section.icon
            return (
              <motion.div
                key={section.key}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                viewport={{ once: true }}
              >
                <Link
                  href={section.href}
                  className="group flex flex-col h-full bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-7 hover:bg-white/10 hover:border-gold-500/50 transition-all"
                >
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${section.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">
                    {t(`learn.sections.${section.key}`)}
                  </h3>
                  <p className="text-sm text-gray-400 mb-4 leading-relaxed flex-1">
                    {t(`learn.descriptions.${section.key}`)}
                  </p>
                  <span className="inline-flex items-center gap-2 text-gold-500 font-semibold text-sm group-hover:text-gold-400">
                    {t('learn.readMore')}
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* Quick links: Training + Services */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-2 gap-6">
          <Link
            href="/training"
            className="group bg-gradient-to-br from-white/10 to-white/5 border border-white/15 rounded-3xl p-8 hover:border-gold-500/40 transition-all flex items-center gap-6"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <Rocket className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-1">{t('training.title')}</h3>
              <p className="text-gray-300 text-sm">{t('training.subtitle')}</p>
            </div>
          </Link>
          <Link
            href="/services"
            className="group bg-gradient-to-br from-white/10 to-white/5 border border-white/15 rounded-3xl p-8 hover:border-gold-500/40 transition-all flex items-center gap-6"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gold-500 to-gold-700 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-1">{t('services.title')}</h3>
              <p className="text-gray-300 text-sm">{t('services.subtitle')}</p>
            </div>
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  )
}
