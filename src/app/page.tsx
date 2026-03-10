'use client';

import React from 'react';
import Link from 'next/link';
import styles from './page.module.css';
import { motion } from 'framer-motion';
import { Star, Shield, Zap, CheckCircle, ArrowRight, Smartphone, LayoutDashboard, Palette } from 'lucide-react';

export default function LandingPage() {
    const fadeIn = {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.6 }
    };

    return (
        <main className={styles.main}>
            {/* Header/Navbar */}
            <nav className={`${styles.nav} glass`}>
                <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '80px' }}>
                    <div className={styles.logo}>
                        <Star className={styles.logoIcon} />
                        <span className="premium-gradient">Fideliza+</span>
                    </div>
                    <div className={styles.navLinks}>
                        <a href="#features">Recursos</a>
                        <a href="#pricing">Preços</a>
                        <Link href="/admin" className={styles.loginBtn}>Acesso Admin</Link>
                        <Link href="/dashboard" className={styles.ctaBtnSmall}>Área da Loja</Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className={styles.hero}>
                <div className="container">
                    <motion.div
                        className={styles.heroContent}
                        initial="initial"
                        animate="animate"
                        variants={fadeIn}
                    >
                        <h1 className={styles.heroTitle}>
                            Transforme Clientes em <span className="premium-gradient">Fãs Fiéis</span>
                        </h1>
                        <p className={styles.heroSubtitle}>
                            O sistema de fidelidade mais completo e personalizável para sua loja.
                            Pontos interativos, prêmios exclusivos e uma identidade visual que é a sua cara.
                        </p>
                        <div className={styles.heroActions}>
                            <Link href="/dashboard" className={styles.ctaBtn}>
                                Começar Grátis <ArrowRight size={20} />
                            </Link>
                            <Link href="/dashboard" className={styles.secondaryBtn}>
                                Ver Demonstração
                            </Link>
                        </div>
                    </motion.div>
                </div>
                <div className={styles.heroBg}>
                    <div className={styles.blob1}></div>
                    <div className={styles.blob2}></div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className={styles.features}>
                <div className="container">
                    <div className={styles.sectionHeader}>
                        <h2 className={styles.sectionTitle}>Tudo o que sua loja precisa</h2>
                        <p className={styles.sectionSubtitle}>Simples para você, viciante para o seu cliente.</p>
                    </div>

                    <div className={styles.grid}>
                        <div className={`${styles.card} glass`}>
                            <Palette className={styles.cardIcon} />
                            <h3>Personalização Total</h3>
                            <p>Coloque sua logo, escolha suas cores e ajuste o painel de acordo com sua identidade visual.</p>
                        </div>
                        <div className={`${styles.card} glass`}>
                            <Zap className={styles.cardIcon} />
                            <h3>Pontos Interativos</h3>
                            <p>Sistema de pontos fácil de gerenciar e editar. Seus clientes acompanham tudo em tempo real.</p>
                        </div>
                        <div className={`${styles.card} glass`}>
                            <LayoutDashboard className={styles.cardIcon} />
                            <h3>Painel Administrativo</h3>
                            <p>Gerencie todas as suas assinaturas e veja o crescimento da sua rede de fidelidade.</p>
                        </div>
                        <div className={`${styles.card} glass`}>
                            <Smartphone className={styles.cardIcon} />
                            <h3>Experiência Mobile</h3>
                            <p>Seu cliente resgata pontos e troca por prêmios direto do celular, sem complicação.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className={styles.pricing}>
                <div className="container">
                    <div className={styles.pricingCard + " glass"}>
                        <span className={styles.badge}>40 Dias Grátis</span>
                        <h2>Fideliza+ Pro</h2>
                        <div className={styles.price}>
                            <span className={styles.currency}>R$</span>
                            <span className={styles.amount}>39,90</span>
                            <span className={styles.period}>/mês</span>
                        </div>
                        <ul className={styles.benefits}>
                            <li><CheckCircle size={18} /> Clientes Ilimitados</li>
                            <li><CheckCircle size={18} /> Sistema de Pontos Editável</li>
                            <li><CheckCircle size={18} /> Prêmios Personalizáveis</li>
                            <li><CheckCircle size={18} /> Identidade Visual Própria</li>
                            <li><CheckCircle size={18} /> Suporte Prioritário</li>
                        </ul>
                        <Link href="/dashboard" className={styles.ctaBtnFull}>Assinar Agora</Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className={styles.footer}>
                <div className="container">
                    <div className={styles.footerContent}>
                        <div className={styles.logo}>
                            <Star className={styles.logoIcon} />
                            <span className="premium-gradient">Fideliza+</span>
                        </div>
                        <p>© 2026 Fideliza+. Todos os direitos reservados.</p>
                    </div>
                </div>
            </footer>
        </main>
    );
}
