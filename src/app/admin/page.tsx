'use client';

import React, { useState, useEffect } from 'react';
import styles from './admin.module.css';
import {
    Users, Store, CreditCard, Activity, Search, Filter,
    MoreVertical, Check, X, ExternalLink, LogOut, RefreshCw,
    TrendingUp, ShieldCheck, Zap
} from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboard() {
    const [shops, setShops] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeSection, setActiveSection] = useState('dashboard');
    const [lastFetch, setLastFetch] = useState<string>('');

    useEffect(() => {
        fetchShops();
    }, []);

    const fetchShops = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/shops');
            const data = await res.json();
            if (Array.isArray(data)) {
                setShops(data);
                setLastFetch(new Date().toLocaleTimeString());
            } else {
                setShops([]);
            }
        } catch (err) {
            console.error('Fetch error:', err);
            setShops([]);
        } finally {
            setLoading(false);
        }
    };

    const toggleStatus = async (id: string, currentStatus: boolean) => {
        try {
            const res = await fetch(`/api/shops/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isActive: !currentStatus }),
            });
            if (res.ok) {
                fetchShops();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const filteredShops = shops.filter(shop =>
        shop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        shop.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        shop.slug.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const activeShopsCount = shops.filter(s => s.isActive).length;
    const totalExpectedRevenue = activeShopsCount * 39.90;

    if (loading && shops.length === 0) return (
        <div className={styles.container} style={{ justifyContent: 'center', alignItems: 'center' }}>
            <div className={styles.pulseDot} style={{ width: '40px', height: '40px' }}></div>
            <p style={{ marginTop: '20px', fontWeight: 800 }}>Iniciando Fideliza+ Admin...</p>
        </div>
    );

    return (
        <div className={styles.container}>
            {/* Sidebar */}
            <aside className={styles.sidebar}>
                <div className={styles.logo}>
                    <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
                        <span className="premium-gradient">Fideliza+</span>
                    </Link>
                    <span className={styles.adminBadge}>Centro de Controle</span>
                </div>

                <nav className={styles.sideNav}>
                    <button
                        className={activeSection === 'dashboard' ? styles.active : ''}
                        onClick={() => setActiveSection('dashboard')}
                    >
                        <Activity size={20} /> <span>Visão Geral</span>
                    </button>
                    <button
                        className={activeSection === 'shops' ? styles.active : ''}
                        onClick={() => setActiveSection('shops')}
                    >
                        <Store size={20} /> <span>Lojas</span>
                    </button>
                    <button
                        className={activeSection === 'users' ? styles.active : ''}
                        onClick={() => setActiveSection('users')}
                    >
                        <Users size={20} /> <span>Administradores</span>
                    </button>
                    <button
                        className={activeSection === 'billing' ? styles.active : ''}
                        onClick={() => setActiveSection('billing')}
                    >
                        <CreditCard size={20} /> <span>Assinaturas</span>
                    </button>
                </nav>

                <Link href="/" className={styles.logoutBtn}>
                    <LogOut size={18} /> <span>Sair do Painel</span>
                </Link>
            </aside>

            {/* Main Content */}
            <main className={styles.content}>
                <header className={styles.header}>
                    <div className={styles.titleArea}>
                        <h1>
                            {activeSection === 'dashboard' ? 'Visão Geral' :
                                activeSection === 'shops' ? 'Lojas' :
                                    activeSection === 'users' ? 'Painel Administrativo' :
                                        activeSection === 'billing' ? 'Faturamento' : 'Painel'}
                        </h1>
                        <p style={{ opacity: 0.6, fontSize: '0.9rem', fontWeight: 600 }}>
                            {activeSection === 'dashboard' ? 'Métricas e performance em tempo real' :
                                `Gerenciamento de ${activeSection === 'shops' ? 'lojas parceiras' :
                                    activeSection === 'users' ? 'administradores do sistema' : 'cobrança e assinaturas'}`}
                        </p>
                    </div>

                    <div className={styles.userProfile}>
                        <div className={styles.userInfo}>
                            <span>Dono do SaaS</span>
                            <small>Acesso Total</small>
                        </div>
                        <div className={styles.avatar}>AD</div>
                    </div>
                </header>

                {activeSection === 'dashboard' && (
                    <>
                        <div className={styles.statsGrid}>
                            <div className={`${styles.statCard} glass`}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <h3>Total de Lojas</h3>
                                    <TrendingUp size={20} style={{ color: 'var(--primary)' }} />
                                </div>
                                <p className={styles.statValue}>{shops.length}</p>
                                <span className={styles.statLabel}>
                                    <span style={{ color: '#10b981' }}>+12%</span> vs mês passado
                                </span>
                            </div>

                            <div className={`${styles.statCard} glass`}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <h3>Receita (MRR)</h3>
                                    <Zap size={20} style={{ color: '#fbbf24' }} />
                                </div>
                                <p className={styles.statValue}>R$ {totalExpectedRevenue.toFixed(2)}</p>
                                <span className={styles.statLabel}>
                                    <span style={{ color: '#10b981' }}>{activeShopsCount}</span> lojas pagantes
                                </span>
                            </div>

                            <div className={`${styles.statCard} glass`}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <h3>Integridade</h3>
                                    <ShieldCheck size={20} style={{ color: '#10b981' }} />
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '1rem' }}>
                                    <p className={styles.statValue} style={{ fontSize: '2rem' }}>100%</p>
                                    <div className={styles.pulseDot}></div>
                                </div>
                                <span className={styles.statLabel} style={{ marginTop: '0.5rem' }}>Sistema Operacional</span>
                            </div>
                        </div>

                        <section className={styles.tableSection}>
                            <div className={styles.tableHeader}>
                                <div>
                                    <h2>Lojas Parceiras</h2>
                                    <small style={{ opacity: 0.5 }}>Última atualização: {lastFetch}</small>
                                </div>
                                <div className={styles.tableActions}>
                                    <div className={styles.searchBox}>
                                        <Search size={18} />
                                        <input
                                            type="text"
                                            placeholder="Buscar por nome, email ou link..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                    </div>
                                    <button className={styles.filterBtn} onClick={() => fetchShops()}>
                                        <RefreshCw size={18} className={loading ? styles.spinner : ''} />
                                        <span>Atualizar</span>
                                    </button>
                                </div>
                            </div>

                            <div className={`${styles.tableWrapper} glass`}>
                                <table className={styles.table}>
                                    <thead>
                                        <tr>
                                            <th>Loja</th>
                                            <th>Responsável</th>
                                            <th>Status</th>
                                            <th>Mensalidade</th>
                                            <th>Gerenciar</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredShops.map(shop => (
                                            <tr key={shop.id}>
                                                <td>
                                                    <div className={styles.shopNameCell}>
                                                        <strong>{shop.name}</strong>
                                                        <Link href={`/p/${shop.slug}`} target="_blank" className={styles.slugLink}>
                                                            /{shop.slug} <ExternalLink size={12} />
                                                        </Link>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                        <span style={{ fontWeight: 600 }}>{shop.email.split('@')[0]}</span>
                                                        <small style={{ opacity: 0.6 }}>{shop.email}</small>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className={`${styles.statusBadge} ${shop.isActive ? styles.statusActive : styles.statusInactive}`}>
                                                        {shop.isActive ? 'Ativo' : 'Pendente'}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span style={{ fontWeight: 800 }}>R$ 39,90</span>
                                                </td>
                                                <td>
                                                    <div className={styles.actions}>
                                                        <button
                                                            onClick={() => toggleStatus(shop.id, shop.isActive)}
                                                            className={shop.isActive ? styles.deactivateBtn : styles.activateBtn}
                                                            title={shop.isActive ? 'Bloquear Acesso' : 'Ativar Acesso'}
                                                        >
                                                            {shop.isActive ? <X size={16} /> : <Check size={16} />}
                                                        </button>
                                                        <button className={styles.moreBtn} title="Configurações Avançadas">
                                                            <MoreVertical size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {filteredShops.length === 0 && (
                                            <tr>
                                                <td colSpan={5} style={{ textAlign: 'center', padding: '5rem', opacity: 0.5 }}>
                                                    Nenhum registro encontrado para sua busca.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </>
                )}

                {activeSection !== 'dashboard' && (
                    <div className={styles.placeholderSection}>
                        <div className="glass" style={{ padding: '5rem', borderRadius: '3rem', textAlign: 'center', maxWidth: '600px' }}>
                            <div className={styles.avatar} style={{ margin: '0 auto 2rem', width: '80px', height: '80px', fontSize: '2rem' }}>?</div>
                            <h2>Módulo em Expansão</h2>
                            <p style={{ opacity: 0.7, lineHeight: 1.6, marginTop: '1rem' }}>
                                A área de <strong>{activeSection === 'users' ? 'Gestão de Usuários' : 'Assinaturas e Cobrança'}</strong> está sendo otimizada para suportar alta escala.
                            </p>
                            <button className={styles.saveBtn} style={{ marginTop: '3rem' }} onClick={() => setActiveSection('dashboard')}>
                                Retornar ao Dashboard
                            </button>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
