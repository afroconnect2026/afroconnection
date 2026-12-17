'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Clock,
  GraduationCap,
  Laptop,
  Monitor,
  Rocket,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react'
import PublicNav from '@/components/marketing/PublicNav'
import PublicFooter from '@/components/marketing/PublicFooter'
import { useTranslation } from '@/lib/i18n/LanguageContext'

const categories = [
  { key: 'entrepreneurship', icon: Rocket, color: 'from-primary-500 to-primary-600' },
  { key: 'investment', icon: TrendingUp, color: 'from-gold-500 to-gold-600' },
  { key: 'leadership', icon: Users, color: 'from-blue-500 to-blue-600' },
  { key: 'digital', icon: Laptop, color: 'from-purple-500 to-purple-600' },
]

const programMeta: Record<string, { level: string; format: string; duration: string }[]> = {
  entrepreneurship: [
    { level: 'beginner', format: 'workshop', duration: '2' },
    { level: 'intermediate', format: 'online', duration: '4' },
    { level: 'advanced', format: 'mentorship', duration: '6' },
    { level: 'intermediate', format: 'online', duration: '3' },
  ],
  investment: [
    { level: 'beginner', format: 'online', duration: '2' },
    { level: 'intermediate', format: 'workshop', duration: '3' },
    { level: 'advanced', format: 'workshop', duration: '4' },
    { level: 'intermediate', format: 'online', duration: '5' },
  ],
  leadership: [
    { level: 'advanced', format: 'mentorship', duration: '8' },
    { level: 'intermediate', format: 'workshop', duration: '3' },
    { level: 'advanced', format: 'online', duration: '4' },
    { level: 'intermediate', format: 'mentorship', duration: '6' },
  ],
  digital: [
    { level: 'beginner', format: 'online', duration: '4' },
    { level: 'intermediate', format: 'online', duration: '5' },
    { level: 'beginner', format: 'online', duration: '3' },
    { level: 'intermediate', format: 'workshop', duration: '4' },
  ],
}

const stats = [
  { key: 'programs', value: '16' },
  { key: 'categories', value: '4' },
  { key: 'formats', value: '3' },
  { key: 'languages', value: '2' },
]

const levelColors: Record<string, string> = {
  beginner: 'text-green-400 bg-green-500/10 border-green-500/20',
  intermediate: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  advanced: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
}

const formatIcons: Record<string, typeof Monitor> = {
  online: Monitor,
  workshop: Users,
  mentorship: GraduationCap,
}

export default function TrainingPage() {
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
            <span className="text-white font-medium">{t('breadcrumbs.training')}</span>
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
            <span className="text-white text-sm font-medium">{t('training.title')}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-display font-bold text-white mb-6 leading-tight">
            {t('training.title')}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-200 leading-relaxed max-w-3xl mx-auto">
            {t('training.subtitle')}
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
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">{t(`training.stats.${stat.key}`)}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Training Categories */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-6xl mx-auto space-y-8">
          {categories.map((cat, i) => {
            const Icon = cat.icon
            const programs: string[] = t(`training.categories.${cat.key}.programs`) as any
            const meta = programMeta[cat.key] || []
            return (
              <motion.div
                key={cat.key}
                className="bg-gradient-to-br from-white/10 to-white/5 border border-white/15 rounded-3xl overflow-hidden"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <div className={`h-1.5 bg-gradient-to-r ${cat.color}`} />
                <div className="p-8 sm:p-10">
                  <div className="flex flex-col md:flex-row gap-8">
                    <div className="md:w-1/3">
                      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center mb-4`}>
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      <h2 className="text-2xl font-display font-bold text-white mb-2">
                        {t(`training.categories.${cat.key}.title`)}
                      </h2>
                      <p className="text-gray-300 text-sm leading-relaxed">
                        {t(`training.categories.${cat.key}.description`)}
                      </p>
                    </div>
                    <div className="md:w-2/3">
                      <h3 className="text-sm font-semibold text-gold-500 uppercase tracking-wider mb-4">
                        {t('labels.programs')}
                      </h3>
                      <div className="grid sm:grid-cols-2 gap-4">
                        {Array.isArray(programs) && programs.map((program, j) => {
                          const m = meta[j]
                          const FormatIcon = m ? (formatIcons[m.format] || BookOpen) : BookOpen
                          return (
                            <div
                              key={j}
                              className="bg-navy-900/40 border border-white/10 rounded-xl p-4 hover:border-white/20 transition-all"
                            >
                              <div className="flex items-start gap-3 mb-3">
                                <BookOpen className="w-5 h-5 text-gold-500 shrink-0 mt-0.5" />
                                <div className="flex-1">
                                  <p className="text-white font-medium text-sm">{program}</p>
                                  <span className="text-xs text-gold-500/80 font-medium">{t('training.comingSoon')}</span>
                                </div>
                              </div>
                              {m && (
                                <div className="flex flex-wrap gap-2 mt-2">
                                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border ${levelColors[m.level] || ''}`}>
                                    {t(`training.meta.${m.level}`)}
                                  </span>
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium text-gray-400 bg-white/5 border border-white/10">
                                    <FormatIcon className="w-3 h-3" />
                                    {t(`training.meta.${m.format}`)}
                                  </span>
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium text-gray-400 bg-white/5 border border-white/10">
                                    <Clock className="w-3 h-3" />
                                    {m.duration} {t('training.meta.weeks')}
                                  </span>
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary-600 to-primary-700">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">
            {t('training.cta.title')}
          </h2>
          <p className="text-lg text-white/90 mb-8">{t('training.cta.subtitle')}</p>
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-400 to-gold-500 text-navy-900 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-gold-500/50 hover:scale-105 transition-all shadow-xl"
          >
            <UserPlus className="w-5 h-5" />
            {t('training.cta.button')}
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  )
}
