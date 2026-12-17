'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Banknote,
  Heart,
  Leaf,
  Laptop,
  Sun,
  TrendingUp,
  Truck,
  UserPlus,
} from 'lucide-react'
import PublicNav from '@/components/marketing/PublicNav'
import PublicFooter from '@/components/marketing/PublicFooter'
import { useTranslation } from '@/lib/i18n/LanguageContext'

const trendingSectors = [
  { key: 'fintech', icon: Banknote, color: 'from-primary-500 to-primary-600' },
  { key: 'healthtech', icon: Heart, color: 'from-red-500 to-red-600' },
  { key: 'agritech', icon: Leaf, color: 'from-green-500 to-green-600' },
  { key: 'ecommerce', icon: Truck, color: 'from-gold-500 to-gold-600' },
  { key: 'edtech', icon: Laptop, color: 'from-blue-500 to-blue-600' },
  { key: 'cleanEnergy', icon: Sun, color: 'from-yellow-500 to-orange-500' },
]

export default function TrendingBusinessesPage() {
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
            <TrendingUp className="w-4 h-4 text-gold-500" />
            <span className="text-white text-sm font-medium">{t('learn.sections.trendingBusinesses')}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-display font-bold text-white mb-6 leading-tight">
            {t('trendingBusinesses.title')}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-200 leading-relaxed max-w-3xl mx-auto">
            {t('trendingBusinesses.subtitle')}
          </p>
        </motion.div>
      </section>

      {/* Sectors Grid */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {trendingSectors.map((sector, i) => {
            const Icon = sector.icon
            return (
              <motion.div
                key={sector.key}
                className="bg-gradient-to-br from-white/10 to-white/5 border border-white/15 rounded-2xl p-7 hover:border-gold-500/40 transition-all"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                viewport={{ once: true }}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${sector.color} flex items-center justify-center mb-5`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{t(`trendingBusinesses.sectors.${sector.key}.title`)}</h3>
                <p className="text-sm text-gray-300 leading-relaxed mb-4">{t(`trendingBusinesses.sectors.${sector.key}.description`)}</p>
                <div className="bg-navy-900/40 rounded-lg px-3 py-2">
                  <p className="text-xs font-semibold text-gold-500">{t(`trendingBusinesses.sectors.${sector.key}.growth`)}</p>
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
            {t('trendingBusinesses.cta.title')}
          </h2>
          <p className="text-lg text-white/90 mb-8">
            {t('trendingBusinesses.cta.subtitle')}
          </p>
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-400 to-gold-500 text-navy-900 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-gold-500/50 hover:scale-105 transition-all shadow-xl"
          >
            <UserPlus className="w-5 h-5" />
            {t('trendingBusinesses.cta.button')}
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  )
}
