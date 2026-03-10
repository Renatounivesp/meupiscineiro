'use client';

import React, { useState, useEffect } from 'react';
import styles from './p.module.css';
import { Search, Star, ArrowRight, User, ShoppingBag, Gift } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function CustomerHome() {
    const [shops, setShops] = useState<any[]>([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchShops();
    }, []);

    const fetchShops = async () => {
        try {
            const res = await fetch('/api/shops');
            const data = await res.json();
            if (Array.isArray(data)) {
                setShops(data.filter(s => s.isActive));
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filteredShops = shops.filter(s =>
        s.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className={styles.container}>
            <nav className={`${styles.nav} glass`}>
                <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '70px' }}>
                    <Link href="/" className={styles.logo}>
                        <Star className={styles.logoIcon} />
                        <span>Fideliza+</span>
                    </Link>
                    <div className={styles.navActions}>
                        <button className={styles.loginBtn}>Entrar</button>
                        <button className={styles.registerBtn}>Criar Conta</button>
                    </div>
                </div>
            </nav>

            <main className={styles.main}>
                <section className={styles.hero}>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        Seus pontos em um só <span className="premium-gradient">lugar</span>
                    </motion.h1>
                    <p>Encontre suas lojas favoritas e acompanhe seus prêmios.</p>

                    <div className={styles.searchContainer}>
                        <Search size={22} className={styles.searchIcon} />
                        <input
                            type="text"
                            placeholder="Buscar loja ou restaurante..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </section>

                <section className={styles.shopGrid}>
                    <div className={styles.sectionHeader}>
                        <h2>Lojas Parceiras</h2>
                        <span>{filteredShops.length} lojas encontradas</span>
                    </div>

                    {loading ? (
                        <p>Carregando lojas...</p>
                    ) : (
                        <div className={styles.grid}>
                            {filteredShops.map(shop => (
                                <Link href={`/p/${shop.slug}`} key={shop.id} className={`${styles.shopCard} glass`}>
                                    <div className={styles.shopCover} style={{ background: shop.primaryColor, overflow: 'hidden' }}>
                                        {shop.logoUrl ? (
                                            <img src={shop.logoUrl} alt={shop.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            shop.name.substring(0, 2).toUpperCase()
                                        )}
                                    </div>
                                    <div className={styles.shopInfo}>
                                        <h3>{shop.name}</h3>
                                        <div className={styles.shopTags}>
                                            <span style={{ color: shop.primaryColor }}>Fidelidade Ativa</span>
                                            <ArrowRight size={16} />
                                        </div>
                                    </div>
                                </Link>
                            ))}
                            {filteredShops.length === 0 && !loading && (
                                <div className={styles.emptyState}>
                                    <ShoppingBag size={48} opacity={0.3} />
                                    <p>Nenhuma loja encontrada para "{search}"</p>
                                </div>
                            )}
                        </div>
                    )}
                </section>

                <section className={`${styles.ctaCard} glass`}>
                    <Gift size={40} className={styles.ctaIcon} />
                    <div className={styles.ctaText}>
                        <h3>Ainda não tem conta?</h3>
                        <p>Cadastre-se agora e comece a acumular pontos em todas as nossas lojas parceiras.</p>
                    </div>
                    <button className={styles.ctaBtn}>Cadastrar Grátis</button>
                </section>
            </main>

            <footer className={styles.footer}>
                <p>© 2026 Fideliza+. Viva a fidelidade.</p>
            </footer>
        </div>
    );
}
