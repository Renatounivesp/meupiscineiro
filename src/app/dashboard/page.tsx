'use client';

import React, { useState, useEffect } from 'react';
import styles from './dashboard.module.css';
import {
    Users, Gift, Palette, Settings, TrendingUp, Plus,
    Search, Save, Upload, Trash2, Edit2, Check, X, AlertCircle, LogOut, ExternalLink,
    QrCode, Share2, Download, BarChart3, Clock, Star
} from 'lucide-react';
import Link from 'next/link';
import { QRCodeCanvas } from 'qrcode.react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line, AreaChart, Area, Cell, PieChart, Pie
} from 'recharts';

export default function ShopDashboard() {
    const [activeTab, setActiveTab] = useState('geral');
    const [shop, setShop] = useState<any>(null);
    const [customers, setCustomers] = useState<any[]>([]);
    const [rewards, setRewards] = useState<any[]>([]);
    const [transactions, setTransactions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [customerSearch, setCustomerSearch] = useState('');

    // Form states
    const [newReward, setNewReward] = useState({ name: '', description: '', pointCost: 100 });
    const [isAddingReward, setIsAddingReward] = useState(false);

    const [newCustomer, setNewCustomer] = useState({ name: '', identifier: '' });
    const [isAddingCustomer, setIsAddingCustomer] = useState(false);

    const [editingReward, setEditingReward] = useState<any>(null);

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            setLoading(true);
            const shopsRes = await fetch('/api/shops');
            const shops = await shopsRes.json();

            if (Array.isArray(shops) && shops.length > 0) {
                const currentShop = shops[0];

                const shopDetailRes = await fetch(`/api/shops/${currentShop.id}`);
                const shopDetail = await shopDetailRes.json();

                if (shopDetail && !shopDetail.error) {
                    setShop(shopDetail);
                    fetchRewards(currentShop.id);
                    fetchCustomers(currentShop.id);
                    fetchTransactions(currentShop.id);
                } else {
                    setShop(currentShop);
                }
            }
        } catch (err) {
            console.error('Dashboard init error:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchRewards = async (shopId: string) => {
        try {
            const res = await fetch(`/api/rewards`);
            const data = await res.json();
            if (Array.isArray(data)) {
                setRewards(data.filter((r: any) => r.shopId === shopId));
            }
        } catch (err) {
            console.error(err);
        }
    };

    const fetchCustomers = async (shopId: string) => {
        try {
            const res = await fetch(`/api/customers`);
            const data = await res.json();
            if (Array.isArray(data)) {
                setCustomers(data.filter((c: any) => c.shopId === shopId));
            }
        } catch (err) {
            console.error(err);
        }
    };

    const fetchTransactions = async (shopId: string) => {
        try {
            const res = await fetch(`/api/transactions`);
            const data = await res.json();
            if (Array.isArray(data)) {
                setTransactions(data.filter((t: any) => t.shopId === shopId).sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleSaveBranding = async () => {
        if (!shop) return;
        try {
            const res = await fetch(`/api/shops/${shop.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    primaryColor: shop.primaryColor,
                    secondaryColor: shop.secondaryColor,
                    logoUrl: shop.logoUrl,
                }),
            });
            if (res.ok) {
                const updatedShop = await res.json();
                setShop(updatedShop);
                alert('Identidade visual salva!');
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpdateSettings = async () => {
        if (!shop) return;
        try {
            const res = await fetch(`/api/shops/${shop.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: shop.name,
                    slug: shop.slug,
                    ownerAvatarUrl: shop.ownerAvatarUrl,
                    pointExchangeRate: parseFloat(shop.pointExchangeRate.toString()),
                }),
            });
            if (res.ok) alert('Configurações atualizadas com sucesso!');
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreateReward = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!shop) return;
        try {
            const res = await fetch(editingReward ? `/api/rewards/${editingReward.id}` : '/api/rewards', {
                method: editingReward ? 'PATCH' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...newReward,
                    shopId: shop.id
                }),
            });

            if (res.ok) {
                setIsAddingReward(false);
                setEditingReward(null);
                setNewReward({ name: '', description: '', pointCost: 100 });
                fetchRewards(shop.id);
                alert(editingReward ? 'Prêmio atualizado!' : 'Prêmio criado!');
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleDeleteReward = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir este prêmio?')) return;
        try {
            const res = await fetch(`/api/rewards/${id}`, { method: 'DELETE' });
            if (res.ok) {
                fetchRewards(shop.id);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleEditReward = (reward: any) => {
        setEditingReward(reward);
        setNewReward({
            name: reward.name,
            description: reward.description || '',
            pointCost: reward.pointCost
        });
        setIsAddingReward(true);
    };

    const handleCreateCustomer = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!shop) return;
        try {
            const res = await fetch('/api/customers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...newCustomer,
                    shopId: shop.id
                }),
            });
            if (res.ok) {
                setIsAddingCustomer(false);
                setNewCustomer({ name: '', identifier: '' });
                fetchCustomers(shop.id);
            } else {
                alert('Erro ao cadastrar cliente. Verifique se o identificador já existe.');
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleAddPoints = async (customerId: string) => {
        const amount = parseInt(prompt('Valor da compra em R$?') || '0');
        if (amount <= 0) return;

        // Calculate points based on exchange rate
        const pointsToAdd = Math.floor(amount * (shop.pointExchangeRate || 1));

        try {
            const res = await fetch('/api/transactions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'EARN',
                    amount: pointsToAdd,
                    customerId,
                    shopId: shop.id,
                    reason: `Venda de R$ ${amount.toFixed(2)}`
                }),
            });
            if (res.ok) {
                alert(`${pointsToAdd} pontos adicionados com sucesso!`);
                const customer = customers.find(c => c.id === customerId);
                const text = `Oi ${customer?.name}! Você acaba de ganhar ${pointsToAdd} pontos na ${shop.name}! Seu novo saldo é ${(customer?.points || 0) + pointsToAdd} pontos. 🚀`;
                if (confirm('Deseja enviar notificação via WhatsApp?')) {
                    const phone = customer?.phone || customer?.identifier?.replace(/\D/g, '');
                    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
                }
                fetchCustomers(shop.id);
                fetchTransactions(shop.id);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const filteredCustomers = customers.filter(c =>
        c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
        c.identifier.toLowerCase().includes(customerSearch.toLowerCase())
    );

    if (loading || !shop) return <div className={styles.container}><p>Carregando painel...</p></div>;

    return (
        <div className={styles.container}>
            {/* Sidebar */}
            <aside className={styles.sidebar}>
                <div className={styles.shopBranding}>
                    <div className={styles.shopLogo} style={{ backgroundColor: shop.primaryColor, overflow: 'hidden' }}>
                        {shop.logoUrl ? (
                            <img src={shop.logoUrl} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            shop.name.substring(0, 2).toUpperCase()
                        )}
                    </div>
                    <div className={styles.shopInfo}>
                        <h4>{shop.name}</h4>
                        <Link href={`/p/${shop.slug}`} target="_blank" className={styles.portalLink}>
                            Ver Portal <ExternalLink size={12} />
                        </Link>
                    </div>
                </div>

                <nav className={styles.sideNav}>
                    <button
                        className={activeTab === 'geral' ? styles.active : ''}
                        onClick={() => setActiveTab('geral')}
                    >
                        <TrendingUp size={20} /> Geral
                    </button>
                    <button
                        className={activeTab === 'analytics' ? styles.active : ''}
                        onClick={() => setActiveTab('analytics')}
                    >
                        <BarChart3 size={20} /> Analíticos
                    </button>
                    <button
                        className={activeTab === 'visual' ? styles.active : ''}
                        onClick={() => setActiveTab('visual')}
                    >
                        <Palette size={20} /> Identidade Visual
                    </button>
                    <button
                        className={activeTab === 'customers' ? styles.active : ''}
                        onClick={() => setActiveTab('customers')}
                    >
                        <Users size={20} /> Clientes
                    </button>
                    <button
                        className={activeTab === 'qrcode' ? styles.active : ''}
                        onClick={() => setActiveTab('qrcode')}
                    >
                        <QrCode size={20} /> QR Code
                    </button>
                    <button
                        className={activeTab === 'rewards' ? styles.active : ''}
                        onClick={() => setActiveTab('rewards')}
                    >
                        <Gift size={20} /> Prêmios
                    </button>
                    <button
                        className={activeTab === 'settings' ? styles.active : ''}
                        onClick={() => setActiveTab('settings')}
                    >
                        <Settings size={20} /> Configurações
                    </button>
                </nav>

                <div className={styles.userProfile}>
                    <div className={styles.avatar}>
                        {shop.ownerAvatarUrl ? (
                            <img src={shop.ownerAvatarUrl} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            'LO'
                        )}
                    </div>
                    <div className={styles.userInfo}>
                        <span>Dono da Loja</span>
                        <small>{shop.email}</small>
                    </div>
                </div>

                <Link href="/" className={styles.logoutBtn}>
                    <LogOut size={18} /> Sair
                </Link>
            </aside>

            <main className={styles.content}>
                {shop.trialEndsAt && new Date(shop.trialEndsAt) > new Date() && (
                    <div className={`${styles.trialBanner} glass`}>
                        <Clock size={18} />
                        <span>Seu período de teste grátis expira em <strong>{Math.ceil((new Date(shop.trialEndsAt).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} dias</strong>. Aproveite!</span>
                    </div>
                )}

                {shop.trialEndsAt && new Date(shop.trialEndsAt) < new Date() && activeTab !== 'settings' && (
                    <div className={styles.expiredOverlay}>
                        <div className={`${styles.expiredCard} glass`}>
                            <AlertCircle size={48} color="#ef4444" />
                            <h2>Seu período de teste expirou</h2>
                            <p>Para continuar usando o Fideliza+ e não perder seus {customers.length} clientes, realize a assinatura do plano Pro.</p>
                            <button className={styles.saveBtn} style={{ background: shop.primaryColor }}>Assinar Agora - R$ 39,90/mês</button>
                        </div>
                    </div>
                )}

                {activeTab === 'geral' && (
                    <div className={styles.tabContent}>
                        <h1>Bem-vindo, {shop.name}</h1>
                        <div className={styles.statsGrid}>
                            <div className={`${styles.statCard} glass`}>
                                <h3>Total de Clientes</h3>
                                <p>{customers.length}</p>
                            </div>
                            <div className={`${styles.statCard} glass`}>
                                <h3>Pontos Totais</h3>
                                <p>{customers.reduce((acc, c) => acc + c.points, 0)}</p>
                            </div>
                            <div className={`${styles.statCard} glass`}>
                                <h3>Prêmios Ativos</h3>
                                <p>{rewards.length}</p>
                            </div>
                        </div>

                        <div className={`${styles.infoCard} glass`}>
                            <AlertCircle size={24} style={{ color: shop.primaryColor }} />
                            <div>
                                <h3>Dica de Fidelidade</h3>
                                <p>Lojas que oferecem prêmios a partir de 500 pontos têm 30% mais engajamento.</p>
                            </div>
                        </div>

                        <div className={styles.recentActivity}>
                            <div className={styles.sectionHeader}>
                                <h2>Atividade Recente</h2>
                                <Link href="#" onClick={() => setActiveTab('customers')} className={styles.viewAll}>Ver Todos</Link>
                            </div>
                            <div className={`${styles.activityList} glass`}>
                                {transactions.slice(0, 5).map(t => (
                                    <div key={t.id} className={styles.activityItem}>
                                        <div className={styles.activityIcon} style={{ background: t.type === 'EARN' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)' }}>
                                            {t.type === 'EARN' ? <Plus size={16} color="#22c55e" /> : <Gift size={16} color="#ef4444" />}
                                        </div>
                                        <div className={styles.activityDetails}>
                                            <p><strong>{t.type === 'EARN' ? 'Pontos Atribuídos' : 'Prêmio Resgatado'}</strong></p>
                                            <small>{t.reason}</small>
                                        </div>
                                        <div className={styles.activityMeta}>
                                            <span className={t.type === 'EARN' ? styles.pointsEarn : styles.pointsRedeem}>
                                                {t.type === 'EARN' ? '+' : '-'}{t.amount} pontos
                                            </span>
                                            <small>{new Date(t.createdAt).toLocaleDateString('pt-BR')}</small>
                                        </div>
                                    </div>
                                ))}
                                {transactions.length === 0 && <p className={styles.emptyMsg}>Nenhuma atividade recente.</p>}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'visual' && (
                    <div className={styles.tabContent}>
                        <h1>Sua Identidade Visual</h1>
                        <p className={styles.subtitle}>Personalize o painel que seu cliente irá ver.</p>

                        <div className={styles.brandingGrid}>
                            <div className={`${styles.editSection} glass`}>
                                <h3>Cores e Logo</h3>
                                <div className={styles.colorPickers}>
                                    <div className={styles.formGroup}>
                                        <label>Logo da Loja (URL)</label>
                                        <input
                                            type="text"
                                            value={shop.logoUrl || ''}
                                            onChange={(e) => setShop({ ...shop, logoUrl: e.target.value })}
                                            placeholder="https://exemplo.com/logo.png"
                                        />
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label>Cor Primária</label>
                                        <div className={styles.pickerWrapper}>
                                            <input
                                                type="color"
                                                value={shop.primaryColor}
                                                onChange={(e) => setShop({ ...shop, primaryColor: e.target.value })}
                                            />
                                            <span>{shop.primaryColor}</span>
                                        </div>
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label>Cor Secundária</label>
                                        <div className={styles.pickerWrapper}>
                                            <input
                                                type="color"
                                                value={shop.secondaryColor}
                                                onChange={(e) => setShop({ ...shop, secondaryColor: e.target.value })}
                                            />
                                            <span>{shop.secondaryColor}</span>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    className={styles.saveBtn}
                                    style={{ background: shop.primaryColor }}
                                    onClick={handleSaveBranding}
                                >
                                    <Save size={18} /> Salvar Alterações
                                </button>
                            </div>

                            <div className={styles.previewSection}>
                                <h3>Pré-visualização do Cliente</h3>
                                <div className={styles.mobileMockup} style={{ background: shop.primaryColor }}>
                                    <div className={styles.mockupHeader}>
                                        <div className={styles.mockupCircle}></div>
                                        <span>{shop.name}</span>
                                    </div>
                                    <div className={styles.mockupCard}>
                                        <small>Seu saldo</small>
                                        <h2>1.250 pontos</h2>
                                        <div className={styles.mockupProgress} style={{ background: shop.secondaryColor }}></div>
                                    </div>
                                    <div className={styles.mockupRewards}>
                                        <div className={styles.mockupReward}></div>
                                        <div className={styles.mockupReward}></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'rewards' && (
                    <div className={styles.tabContent}>
                        <div className={styles.contentHeader}>
                            <h1>Gerenciar Prêmios</h1>
                            <button
                                className={styles.addBtn}
                                style={{ background: shop.primaryColor }}
                                onClick={() => {
                                    setEditingReward(null);
                                    setNewReward({ name: '', description: '', pointCost: 100 });
                                    setIsAddingReward(true);
                                }}
                            >
                                <Plus size={18} /> Novo Prêmio
                            </button>
                        </div>

                        {isAddingReward && (
                            <div className={`${styles.formCard} glass`}>
                                <form onSubmit={handleCreateReward}>
                                    <div className={styles.formGrid}>
                                        <div className={styles.formGroup}>
                                            <label>Nome do Prêmio</label>
                                            <input
                                                type="text"
                                                value={newReward.name}
                                                onChange={(e) => setNewReward({ ...newReward, name: e.target.value })}
                                                placeholder="Ex: Café Grátis"
                                                required
                                            />
                                        </div>
                                        <div className={styles.formGroup}>
                                            <label>Custo em Pontos</label>
                                            <input
                                                type="number"
                                                value={newReward.pointCost}
                                                onChange={(e) => setNewReward({ ...newReward, pointCost: parseInt(e.target.value) })}
                                                required
                                            />
                                        </div>
                                        <div className={styles.formGroupFull}>
                                            <label>Descrição</label>
                                            <textarea
                                                value={newReward.description}
                                                onChange={(e) => setNewReward({ ...newReward, description: e.target.value })}
                                                placeholder="Descreva o prêmio..."
                                            />
                                        </div>
                                    </div>
                                    <div className={styles.formActions}>
                                        <button type="button" onClick={() => {
                                            setIsAddingReward(false);
                                            setEditingReward(null);
                                        }} className={styles.cancelBtn}>Cancelar</button>
                                        <button type="submit" className={styles.saveBtn} style={{ background: shop.primaryColor }}>
                                            {editingReward ? 'Salvar' : 'Cadastrar'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        <div className={styles.rewardsGrid}>
                            {rewards.map(reward => (
                                <div key={reward.id} className={`${styles.rewardCard} glass`}>
                                    <Gift size={24} style={{ color: shop.primaryColor }} />
                                    <div className={styles.rewardInfo}>
                                        <h3>{reward.name}</h3>
                                        <p>{reward.description}</p>
                                        <span className={styles.costBadge} style={{ background: shop.secondaryColor }}>
                                            {reward.pointCost} pontos
                                        </span>
                                    </div>
                                    <div className={styles.rewardActions}>
                                        <button className={styles.iconBtn} onClick={() => handleEditReward(reward)}><Edit2 size={16} /></button>
                                        <button className={styles.iconBtn} onClick={() => handleDeleteReward(reward.id)}><Trash2 size={16} /></button>
                                    </div>
                                </div>
                            ))}
                            {rewards.length === 0 && <p>Nenhum prêmio cadastrado ainda.</p>}
                        </div>
                    </div>
                )}

                {activeTab === 'settings' && (
                    <div className={styles.tabContent}>
                        <h1>Configurações da Loja</h1>
                        <div className={`${styles.formCard} glass`}>
                            <div className={styles.formGrid}>
                                <div className={styles.formGroup}>
                                    <label>Nome da Loja</label>
                                    <input
                                        type="text"
                                        value={shop.name}
                                        onChange={(e) => setShop({ ...shop, name: e.target.value })}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>Slug (URL personalizada)</label>
                                    <input
                                        type="text"
                                        value={shop.slug}
                                        onChange={(e) => setShop({ ...shop, slug: e.target.value })}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>Taxa de Conversão (1 R$ = X Pontos)</label>
                                    <input
                                        type="number"
                                        value={shop.pointExchangeRate}
                                        onChange={(e) => setShop({ ...shop, pointExchangeRate: e.target.value })}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>Foto do Perfil/Avatar (URL)</label>
                                    <input
                                        type="text"
                                        value={shop.ownerAvatarUrl || ''}
                                        onChange={(e) => setShop({ ...shop, ownerAvatarUrl: e.target.value })}
                                        placeholder="https://exemplo.com/avatar.jpg"
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>E-mail de Contato</label>
                                    <input type="email" value={shop.email} readOnly disabled />
                                </div>
                            </div>
                            <button
                                className={styles.saveBtn}
                                onClick={handleUpdateSettings}
                                style={{ background: shop.primaryColor, marginTop: '20px' }}
                            >
                                <Save size={18} /> Salvar Configurações
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 'customers' && (
                    <div className={styles.tabContent}>
                        <div className={styles.contentHeader}>
                            <h1>Clientes</h1>
                            <div className={styles.headerActions}>
                                <div className={styles.searchBox}>
                                    <Search size={18} />
                                    <input
                                        type="text"
                                        placeholder="Buscar por nome ou CPF..."
                                        value={customerSearch}
                                        onChange={(e) => setCustomerSearch(e.target.value)}
                                    />
                                </div>
                                <button
                                    className={styles.addBtn}
                                    style={{ background: shop.primaryColor }}
                                    onClick={() => setIsAddingCustomer(true)}
                                >
                                    <Plus size={18} /> Novo Cliente
                                </button>
                            </div>
                        </div>

                        {isAddingCustomer && (
                            <div className={`${styles.formCard} glass`} style={{ marginBottom: '2rem' }}>
                                <form onSubmit={handleCreateCustomer}>
                                    <div className={styles.formGrid}>
                                        <div className={styles.formGroup}>
                                            <label>Nome Completo</label>
                                            <input
                                                type="text"
                                                value={newCustomer.name}
                                                onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                                                placeholder="Ex: João Silva"
                                                required
                                            />
                                        </div>
                                        <div className={styles.formGroup}>
                                            <label>Identificador (CPF ou Telefone)</label>
                                            <input
                                                type="text"
                                                value={newCustomer.identifier}
                                                onChange={(e) => setNewCustomer({ ...newCustomer, identifier: e.target.value })}
                                                placeholder="Apenas números"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className={styles.formActions}>
                                        <button type="button" onClick={() => setIsAddingCustomer(false)} className={styles.cancelBtn}>Cancelar</button>
                                        <button type="submit" className={styles.saveBtn} style={{ background: shop.primaryColor }}>Cadastrar Cliente</button>
                                    </div>
                                </form>
                            </div>
                        )}

                        <div className={`${styles.tableWrapper} glass`}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Nome</th>
                                        <th>Identificador</th>
                                        <th>Pontos</th>
                                        <th>Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredCustomers.map(customer => (
                                        <tr key={customer.id}>
                                            <td>{customer.name}</td>
                                            <td>{customer.identifier}</td>
                                            <td><strong>{customer.points}</strong></td>
                                            <td>
                                                <button
                                                    className={styles.addPointsBtn}
                                                    onClick={() => handleAddPoints(customer.id)}
                                                    style={{ color: shop.primaryColor }}
                                                >
                                                    + Adicionar Pontos
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredCustomers.length === 0 && (
                                        <tr>
                                            <td colSpan={4} style={{ textAlign: 'center', padding: '3rem', opacity: 0.5 }}>
                                                Nenhum cliente encontrado.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
                {activeTab === 'qrcode' && (
                    <div className={styles.tabContent}>
                        <h1>Seu QR Code de Fidelidade</h1>
                        <p className={styles.subtitle}>Imprima e coloque no balcão para seus clientes escanearem.</p>

                        <div className={styles.qrContainer}>
                            <div className={`${styles.qrCard} glass`}>
                                <div id="qr-code-to-print" className={styles.qrWrapper}>
                                    <QRCodeCanvas
                                        value={typeof window !== 'undefined' ? `${window.location.origin}/p/${shop.slug}` : ''}
                                        size={256}
                                        level={"H"}
                                        includeMargin={true}
                                        imageSettings={shop.logoUrl ? {
                                            src: shop.logoUrl,
                                            height: 48,
                                            width: 48,
                                            excavate: true,
                                        } : undefined}
                                    />
                                    <div className={styles.qrBrand}>
                                        <Star size={18} fill="#ffcc00" color="#ffcc00" />
                                        <span>Fideliza+</span>
                                    </div>
                                </div>
                                <div className={styles.qrActions}>
                                    <button
                                        className={styles.saveBtn}
                                        style={{ background: shop.primaryColor }}
                                        onClick={() => {
                                            const canvas = document.querySelector('canvas');
                                            if (canvas) {
                                                const url = canvas.toDataURL("image/png");
                                                const link = document.createElement('a');
                                                link.download = `qrcode-${shop.slug}.png`;
                                                link.href = url;
                                                link.click();
                                            }
                                        }}
                                    >
                                        <Download size={18} /> Baixar Imagem
                                    </button>
                                    <button className={styles.cancelBtn} onClick={() => window.print()}>
                                        <QrCode size={18} /> Imprimir Placa
                                    </button>
                                </div>
                            </div>

                            <div className={styles.qrInstructions}>
                                <h3>Como usar?</h3>
                                <ol>
                                    <li>Baixe ou imprima seu QR Code exclusivo.</li>
                                    <li>Coloque em locais visíveis (caixa, mesas, vitrine).</li>
                                    <li>O cliente escaneia e cai direto na sua página de pontos.</li>
                                    <li>Não precisa de app! Funciona no navegador do celular.</li>
                                </ol>
                                <div className={styles.linkShare}>
                                    <label>Link Direto:</label>
                                    <div className={styles.copyWrapper}>
                                        <code>{typeof window !== 'undefined' ? `${window.location.origin}/p/${shop.slug}` : ''}</code>
                                        <button onClick={() => {
                                            navigator.clipboard.writeText(`${window.location.origin}/p/${shop.slug}`);
                                            alert('Link copiado!');
                                        }}><Share2 size={16} /></button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                {activeTab === 'analytics' && (
                    <div className={styles.tabContent}>
                        <h1>Análise de Desempenho</h1>
                        <p className={styles.subtitle}>Acompanhe o crescimento e engajamento da sua base de clientes.</p>

                        <div className={styles.analyticsGrid}>
                            <div className={`${styles.chartCard} glass`}>
                                <h3>Pontos Distribuídos (Últimos dias)</h3>
                                <div style={{ width: '100%', height: 300, marginTop: '2rem' }}>
                                    <ResponsiveContainer>
                                        <AreaChart data={transactions.filter(t => t.type === 'EARN').slice(0, 10).reverse().map(t => ({
                                            date: new Date(t.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
                                            pts: t.amount
                                        }))}>
                                            <defs>
                                                <linearGradient id="colorPts" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor={shop.primaryColor} stopOpacity={0.8} />
                                                    <stop offset="95%" stopColor={shop.primaryColor} stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.1)" />
                                            <XAxis dataKey="date" stroke="var(--muted-foreground)" fontSize={12} />
                                            <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                                            <Tooltip
                                                contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px' }}
                                                itemStyle={{ color: shop.primaryColor }}
                                            />
                                            <Area type="monotone" dataKey="pts" stroke={shop.primaryColor} fillOpacity={1} fill="url(#colorPts)" strokeWidth={3} />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div className={`${styles.analyticsStats} glass`}>
                                <div className={styles.statItem}>
                                    <Users size={24} color={shop.primaryColor} />
                                    <div>
                                        <small>Total de Clientes</small>
                                        <h4>{customers.length}</h4>
                                    </div>
                                </div>
                                <div className={styles.statItem}>
                                    <Gift size={24} color="#ef4444" />
                                    <div>
                                        <small>Prêmios Resgatados</small>
                                        <h4>{transactions.filter(t => t.type === 'REDEEM').length}</h4>
                                    </div>
                                </div>
                                <div className={styles.statItem}>
                                    <TrendingUp size={24} color="#22c55e" />
                                    <div>
                                        <small>Taxa de Retenção</small>
                                        <h4>85%</h4>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
