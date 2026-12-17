'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Laptop,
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

export default function TrainingPage() {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-primary-900">
      <PublicNav />

      {/* Hero */}
      <section className="pt-32 pb-16 px-4 sm:px-6 lg:px-8">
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

      {/* Training Categories */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-6xl mx-auto space-y-8">
          {categories.map((cat, i) => {
            const Icon = cat.icon
            const programs: string[] = t(`training.categories.${cat.key}.programs`) as any
            return (
              <motion.div
                key={cat.key}
                className="bg-gradient-to-br from-white/10 to-white/5 border border-white/15 rounded-3xl p-8 sm:p-10"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
              >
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
                      {Array.isArray(programs) && programs.map((program, j) => (
                        <div
                          key={j}
                          className="bg-navy-900/40 border border-white/10 rounded-xl p-4 flex items-center gap-3"
                        >
                          <BookOpen className="w-5 h-5 text-gold-500 shrink-0" />
                          <div>
                            <p className="text-white font-medium text-sm">{program}</p>
                            <span className="text-xs text-gold-500/80 font-medium">{t('training.comingSoon')}</span>
                          </div>
                        </div>
                      ))}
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
