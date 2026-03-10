'use client';

import React, { useState, useEffect } from 'react';
import styles from './portal.module.css';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Gift, History, User, LogOut, Loader2, CheckCircle2, Plus, Share2 } from 'lucide-react';
import Link from 'next/link';

export default function CustomerPortal({ params }: { params: { slug: string } }) {
    const [shop, setShop] = useState<any>(null);
    const [customer, setCustomer] = useState<any>(null);
    const [rewards, setRewards] = useState<any[]>([]);
    const [transactions, setTransactions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('premios');

    // Auth state
    const [identifier, setIdentifier] = useState('');
    const [isLoggingIn, setIsLoggingIn] = useState(false);

    useEffect(() => {
        fetchPortalData();
        // Check local storage for existing session
        const savedCustomer = localStorage.getItem(`fideliza_customer_${params.slug}`);
        if (savedCustomer) {
            setCustomer(JSON.parse(savedCustomer));
        }
    }, [params.slug]);

    const fetchPortalData = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/shops`);
            const shops = await res.json();
            const currentShop = shops.find((s: any) => s.slug === params.slug);

            if (currentShop) {
                setShop(currentShop);
                const rewardsRes = await fetch(`/api/rewards`);
                const allRewards = await rewardsRes.json();
                setRewards(allRewards.filter((r: any) => r.shopId === currentShop.id));
                fetchCustomerTransactions(currentShop.id);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchCustomerTransactions = async (shopId: string) => {
        const savedCustomer = localStorage.getItem(`fideliza_customer_${params.slug}`);
        if (!savedCustomer) return;
        const cust = JSON.parse(savedCustomer);

        try {
            const res = await fetch(`/api/transactions`);
            const data = await res.json();
            if (Array.isArray(data)) {
                setTransactions(data.filter((t: any) => t.customerId === cust.id && t.shopId === shopId).sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoggingIn(true);
        try {
            const res = await fetch('/api/customers');
            const allCustomers = await res.json();
            const found = allCustomers.find((c: any) =>
                c.identifier === identifier && c.shopId === shop.id
            );

            if (found) {
                setCustomer(found);
                localStorage.setItem(`fideliza_customer_${params.slug}`, JSON.stringify(found));
            } else {
                alert('Cliente não encontrado nesta loja. Verifique o identificador ou peça para ser cadastrado no balcão!');
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoggingIn(false);
        }
    };

    const handleLogout = () => {
        setCustomer(null);
        localStorage.removeItem(`fideliza_customer_${params.slug}`);
    };

    const handleRedeem = async (reward: any) => {
        if (!customer || customer.points < reward.pointCost) return;

        if (!confirm(`Deseja resgatar "${reward.name}" por ${reward.pointCost} pontos?`)) return;

        try {
            const res = await fetch('/api/transactions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'REDEEM',
                    amount: reward.pointCost,
                    customerId: customer.id,
                    shopId: shop.id,
                    reason: `Resgate: ${reward.name}`
                }),
            });

            if (res.ok) {
                alert('Prêmio resgatado com sucesso! Mostre esta tela ao atendente ou use o código de resgate.');
                // Update local customer state
                const updatedCustomer = { ...customer, points: customer.points - reward.pointCost };
                setCustomer(updatedCustomer);
                localStorage.setItem(`fideliza_customer_${params.slug}`, JSON.stringify(updatedCustomer));
            }
        } catch (err) {
            console.error(err);
        }
    };

    if (loading || !shop) return <div className={styles.loading}><Loader2 className={styles.spinner} /></div>;

    return (
        <div className={styles.container} style={{ '--primary': shop.primaryColor, '--secondary': shop.secondaryColor } as any}>
            <header className={styles.header} style={{ backgroundColor: shop.primaryColor }}>
                <Link href="/p" className={styles.backLink}>← Todas as lojas</Link>
                <div className={styles.shopBranding}>
                    <div className={styles.logoCircle} style={{ overflow: 'hidden' }}>
                        {shop.logoUrl ? (
                            <img src={shop.logoUrl} alt={shop.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            shop.name.substring(0, 2).toUpperCase()
                        )}
                    </div>
                    <h1>{shop.name}</h1>
                </div>
            </header>

            {!customer ? (
                <div className={styles.authSection}>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`${styles.loginCard} glass`}
                    >
                        <User size={40} className={styles.authIcon} style={{ color: shop.primaryColor }} />
                        <h2>Bem-vindo!</h2>
                        <p>Digite seu CPF ou Telefone para ver seus pontos.</p>
                        <form onSubmit={handleLogin}>
                            <input
                                type="text"
                                placeholder="E-mail, CPF ou Telefone"
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                                required
                            />
                            <button type="submit" style={{ backgroundColor: shop.primaryColor }} disabled={isLoggingIn}>
                                {isLoggingIn ? 'Entrando...' : 'Ver meus pontos'}
                            </button>
                        </form>
                    </motion.div>
                </div>
            ) : (
                <main className={styles.main}>
                    <div className={styles.userCard} style={{ backgroundColor: shop.primaryColor }}>
                        <div className={styles.userHeader}>
                            <span>Olá, {customer.name.split(' ')[0]}!</span>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button
                                    className={styles.logoutBtn}
                                    onClick={() => {
                                        const text = `Meu saldo na ${shop.name} é de ${customer.points} pontos! 🚀`;
                                        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
                                    }}
                                >
                                    <Share2 size={16} />
                                </button>
                                <button onClick={handleLogout} className={styles.logoutBtn}><LogOut size={16} /></button>
                            </div>
                        </div>
                        <div className={styles.balanceInfo}>
                            <small>Seu saldo atual</small>
                            <h3>{customer.points} <span>pontos</span></h3>
                        </div>
                    </div>

                    <nav className={styles.tabs}>
                        <button
                            className={activeTab === 'premios' ? styles.activeTab : ''}
                            onClick={() => setActiveTab('premios')}
                        >
                            <Gift size={18} /> Prêmios
                        </button>
                        <button
                            className={activeTab === 'historico' ? styles.activeTab : ''}
                            onClick={() => setActiveTab('historico')}
                        >
                            <History size={18} /> Histórico
                        </button>
                    </nav>

                    <div className={styles.tabContent}>
                        {activeTab === 'premios' && (
                            <div className={styles.rewardsGrid}>
                                {rewards.map(reward => (
                                    <div key={reward.id} className={`${styles.rewardCard} glass`}>
                                        <div className={styles.rewardHeader}>
                                            <h3>{reward.name}</h3>
                                            <span className={styles.costBadge} style={{ backgroundColor: shop.primaryColor }}>
                                                {reward.pointCost} pontos
                                            </span>
                                        </div>
                                        <p>{reward.description}</p>
                                        <button
                                            className={styles.redeemBtn}
                                            disabled={customer.points < reward.pointCost}
                                            style={{ backgroundColor: customer.points >= reward.pointCost ? shop.primaryColor : '#ccc' }}
                                            onClick={() => handleRedeem(reward)}
                                        >
                                            {customer.points >= reward.pointCost ? 'Resgatar' : 'Pontos insuficientes'}
                                        </button>
                                    </div>
                                ))}
                                {rewards.length === 0 && <p className={styles.emptyMsg}>Nenhum prêmio disponível no momento.</p>}
                            </div>
                        )}

                        {activeTab === 'historico' && (
                            <div className={styles.historyList}>
                                {transactions.map(t => (
                                    <div key={t.id} className={`${styles.historyItem} glass`}>
                                        <div className={styles.historyLeft}>
                                            <div className={styles.typeIcon} style={{ background: t.type === 'EARN' ? 'var(--primary)' : '#ef4444' }}>
                                                {t.type === 'EARN' ? <Plus size={16} /> : <Gift size={16} />}
                                            </div>
                                            <div className={styles.itemInfo}>
                                                <p><strong>{t.type === 'EARN' ? 'Ganhou Pontos' : 'Resgatou Prêmio'}</strong></p>
                                                <small>{t.reason}</small>
                                            </div>
                                        </div>
                                        <div className={styles.itemRight}>
                                            <span className={t.type === 'EARN' ? styles.positive : styles.negative}>
                                                {t.type === 'EARN' ? '+' : '-'}{t.amount} pontos
                                            </span>
                                            <small>{new Date(t.createdAt).toLocaleDateString('pt-BR')}</small>
                                        </div>
                                    </div>
                                ))}
                                {transactions.length === 0 && <p className={styles.emptyMsg}>Nenhuma movimentação encontrada.</p>}
                            </div>
                        )}
                    </div>
                </main>
            )}

            <footer className={styles.footer}>
                <p>Equipado com <strong>Fideliza+</strong></p>
            </footer>
        </div>
    );
}
