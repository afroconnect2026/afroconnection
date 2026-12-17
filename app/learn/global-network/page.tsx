'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  ChevronRight,
  DollarSign,
  Globe2,
  Map,
  Plane,
  ShieldCheck,
  UserPlus,
  Users,
  Zap,
  Heart,
} from 'lucide-react'
import PublicNav from '@/components/marketing/PublicNav'
import PublicFooter from '@/components/marketing/PublicFooter'
import { useTranslation } from '@/lib/i18n/LanguageContext'

const regions = [
  { key: 'africa', emoji: '🌍', color: 'from-primary-500 to-primary-600' },
  { key: 'europe', emoji: '🇪🇺', color: 'from-blue-500 to-blue-600' },
  { key: 'northAmerica', emoji: '🌎', color: 'from-gold-500 to-gold-600' },
  { key: 'middleEast', emoji: '🌏', color: 'from-purple-500 to-purple-600' },
]

const benefits = [
  { key: 'crossBorder', icon: Plane },
  { key: 'diversePerspectives', icon: Users },
  { key: 'capitalFlow', icon: Zap },
  { key: 'diasporaConnection', icon: Heart },
]

const relatedLinks = [
  { key: 'memberTypes', href: '/learn/member-types', icon: Users },
  { key: 'investmentStages', href: '/learn/investment-stages', icon: DollarSign },
  { key: 'accessOverGatekeeping', href: '/learn/access-over-gatekeeping', icon: ShieldCheck },
]

export default function GlobalNetworkPage() {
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
            <span className="text-white font-medium">{t('learn.sections.globalNetwork')}</span>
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
            <Globe2 className="w-4 h-4 text-gold-500" />
            <span className="text-white text-sm font-medium">{t('learn.sections.globalNetwork')}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-display font-bold text-white mb-6 leading-tight">
            {t('globalNetwork.title')}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-200 leading-relaxed max-w-3xl mx-auto">
            {t('globalNetwork.subtitle')}
          </p>
        </motion.div>
      </section>

      {/* Intro */}
      <section className="px-4 sm:px-6 lg:px-8 pb-12">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-white/10 to-white/5 border border-white/15 rounded-3xl p-8 sm:p-10 text-center">
            <Map className="w-12 h-12 text-gold-500 mx-auto mb-4" />
            <p className="text-lg text-gray-200 leading-relaxed">{t('globalNetwork.intro')}</p>
          </div>
        </div>
      </section>

      {/* Regions */}
      <section className="px-4 sm:px-6 lg:px-8 pb-16">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-2 gap-6">
          {regions.map((region, i) => (
            <motion.div
              key={region.key}
              className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-7 hover:bg-white/10 hover:border-gold-500/40 transition-all"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
            >
              <div className="text-4xl mb-4">{region.emoji}</div>
              <h3 className="text-xl font-bold text-white mb-3">
                {t(`globalNetwork.regions.${region.key}.title`)}
              </h3>
              <p className="text-gray-300 text-sm leading-relaxed">
                {t(`globalNetwork.regions.${region.key}.description`)}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white text-center mb-10">
            {t('globalNetwork.benefits.title')}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, i) => {
              const Icon = benefit.icon
              return (
                <motion.div
                  key={benefit.key}
                  className="bg-navy-900/40 border border-white/10 rounded-2xl p-6 text-center"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  viewport={{ once: true }}
                >
                  <Icon className="w-8 h-8 text-gold-500 mx-auto mb-4" />
                  <h4 className="text-white font-bold text-lg mb-2">
                    {t(`globalNetwork.benefits.${benefit.key}.title`)}
                  </h4>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    {t(`globalNetwork.benefits.${benefit.key}.description`)}
                  </p>
                </motion.div>
              )
            })}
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
            {t('globalNetwork.cta.title')}
          </h2>
          <p className="text-lg text-white/90 mb-8">{t('globalNetwork.cta.subtitle')}</p>
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-400 to-gold-500 text-navy-900 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-gold-500/50 hover:scale-105 transition-all shadow-xl"
          >
            <UserPlus className="w-5 h-5" />
            {t('globalNetwork.cta.button')}
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  )
}
