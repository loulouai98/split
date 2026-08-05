'use client';

import { useState, useEffect, useMemo } from 'react';
import { apiFetch } from '@/lib/api'; 
import ItemCustomizationModal from '@/components/ItemCustomizationModal';
import { motion } from 'framer-motion';

const formatPrice = (val: number) => val.toLocaleString() + ' DA';
const getItemImage = (item: any) => item.image_url || item.image || '/placeholder-pizza.png';

// Defined types for safety
interface MenuItem {
    id: string;
    name: string;
    description: string;
    price: number;
    discounted_price?: number;
    promo_active?: boolean;
    category: string;
    image?: string;
    image_url?: string;
    video?: string;
    video_url?: string;
}

interface Sauce {
    id: string;
    name: string;
    available: boolean;
}

interface Topping {
    id: string;
    name: string;
    price_per_50g: number;
    available: boolean;
}

export default function CustomerQRMenu() {
    // ── Core State ──
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [sauces, setSauces] = useState<Sauce[]>([]);
    const [availableToppings, setAvailableToppings] = useState<Topping[]>([]);
    const [loading, setLoading] = useState(true);
    
    // ── Menu Navigation ──
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedItemForModal, setSelectedItemForModal] = useState<MenuItem | null>(null);

    // ── Table & Theme State ──
    const [tableNumber, setTableNumber] = useState('Unknown');
    const [theme, setTheme] = useState('dark'); // 'light' | 'dark' | 'monochrome'
    const [callingWaiter, setCallingWaiter] = useState(false);
    const [callSuccess, setCallSuccess] = useState(false);

    // ── Initialization ──
    useEffect(() => {
        // Automatically register the table based on the QR read URL (e.g., ?table=4)
        const params = new URLSearchParams(window.location.search);
        const table = params.get('table');
        if (table) setTableNumber(table);

        loadMenuData();
    }, []);

    async function loadMenuData() {
        try {
            const [menuRes, sauceRes, toppingRes] = await Promise.all([
                apiFetch('/menu').catch(() => ({ items: [] })),
                apiFetch('/sauces').catch(() => ({ sauces: [] })),
                apiFetch('/toppings').catch(() => ({ toppings: [] }))
            ]);
            setMenuItems(menuRes.menuItems || menuRes.items || []);
            setSauces(sauceRes.sauces || []);
            setAvailableToppings(toppingRes.toppings || []);
        } catch (err) {
            console.error("Failed to load menu", err);
        } finally {
            setLoading(false);
        }
    }

    // ── Call Waiter Function ──
    const handleCallWaiter = async () => {
        if (callingWaiter) return;
        setCallingWaiter(true);
        try {
            await apiFetch('/waiter/call', { 
                method: 'POST', 
                body: JSON.stringify({ table: tableNumber }) 
            });
            setCallSuccess(true);
            setTimeout(() => setCallSuccess(false), 5000);
        } catch (err) {
            console.error(err);
        } finally {
            setCallingWaiter(false);
        }
    };

    // ── Categories & Filtering ──
    const availableCategories = useMemo(() => {
        const dbCats = menuItems.map(i => i.category).filter(Boolean);
        return ['All', ...Array.from(new Set(dbCats))];
    }, [menuItems]);

    const filteredItems = useMemo(() => {
        return menuItems.filter(item => {
            const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
            const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                 (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));
            return matchesCategory && matchesSearch;
        });
    }, [menuItems, selectedCategory, searchQuery]);

    // ── Theme Styling Logic ──
    const getThemeStyles = () => {
        switch(theme) {
            case 'light':
                return {
                    bg: 'bg-gray-50',
                    text: 'text-gray-900',
                    card: 'bg-white border-gray-200 shadow-sm',
                    cardText: 'text-gray-900',
                    cardDesc: 'text-gray-500',
                    header: 'bg-white/90 border-gray-200',
                    chip: 'bg-gray-100 text-gray-600',
                    chipActive: 'bg-red-600 text-white',
                };
            case 'monochrome':
                return {
                    bg: 'bg-black',
                    text: 'text-white',
                    card: 'bg-black border-white/20 shadow-none',
                    cardText: 'text-white',
                    cardDesc: 'text-gray-400',
                    header: 'bg-black/90 border-white/20',
                    chip: 'bg-black border border-white/30 text-gray-300',
                    chipActive: 'bg-white text-black font-extrabold',
                };
            case 'dark':
            default:
                // Based exactly on your reference gradient and glass panels
                return {
                    bg: 'bg-gradient-to-br from-[#0c0e15] via-[#131622] to-[#212638]',
                    text: 'text-[#f1f5f9]',
                    card: 'bg-white/10 backdrop-blur-md border-white/20 shadow-lg',
                    cardText: 'text-white',
                    cardDesc: 'text-gray-300',
                    header: 'bg-[#0c0e15]/80 border-white/10',
                    chip: 'bg-white/5 text-gray-300 border border-white/10',
                    chipActive: 'bg-[#C0392B] text-white',
                };
        }
    };

    const styles = getThemeStyles();

    // ── Visual Menu Item Render ──
    const renderVisualMenuItem = (item: MenuItem) => {
        const imgUrl = getItemImage(item);
        const hasVideo = !!(item.video_url || item.video);

        return (
            <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                key={item.id}
                onClick={() => setSelectedItemForModal(item)}
                className={`rounded-2xl border overflow-hidden transition-shadow flex flex-col cursor-pointer ${styles.card}`}
            >
                {/* Large high-quality photo area */}
                <div className="relative w-full aspect-video bg-gray-800 shrink-0">
                    <img src={imgUrl} alt={item.name} className="w-full h-full object-cover" />
                    {hasVideo && (
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                            <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                <i className="fa-solid fa-play text-white text-sm"></i>
                            </div>
                        </div>
                    )}
                    {item.promo_active && (
                        <span className="absolute top-3 right-3 bg-[#C0392B] text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-md">
                            PROMO
                        </span>
                    )}
                </div>
                
                <div className="p-4 flex flex-col flex-1">
                    <div className="flex justify-between items-start gap-2 mb-1">
                        <h3 className={`font-bold text-lg leading-tight ${styles.cardText}`}>{item.name}</h3>
                        <span className="font-mono text-lg font-extrabold text-[#C0392B]">
                            {formatPrice(item.promo_active && item.discounted_price ? item.discounted_price : item.price)}
                        </span>
                    </div>
                    <p className={`text-xs line-clamp-2 mt-1 ${styles.cardDesc}`}>{item.description}</p>
                    
                    <div className="mt-4 pt-3 border-t border-current/10 text-xs font-semibold text-[#C0392B] flex justify-between items-center">
                        <span>Tap to view options</span>
                        <i className="fa-solid fa-chevron-right"></i>
                    </div>
                </div>
            </motion.div>
        );
    };

    return (
        <div className={`min-h-screen font-sans ${styles.text} ${styles.bg} transition-colors duration-300 pb-28`}>
            
            {/* Header */}
            <header className={`sticky top-0 z-30 px-6 py-4 backdrop-blur-xl border-b transition-colors duration-300 ${styles.header}`}>
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <h1 className="font-serif text-2xl font-extrabold tracking-tight">Table {tableNumber}</h1>
                        <p className="text-xs opacity-70 font-bold uppercase tracking-widest mt-1">View-Only Menu</p>
                    </div>
                    
                    {/* Theme Switcher */}
                    <div className="flex bg-white/10 rounded-full p-1 backdrop-blur-sm border border-white/10">
                        {['light', 'dark', 'monochrome'].map(t => (
                            <button
                                key={t}
                                onClick={() => setTheme(t)}
                                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${theme === t ? 'bg-white text-black shadow-md' : 'text-current opacity-60 hover:opacity-100'}`}
                            >
                                <i className={`fa-solid ${t === 'light' ? 'fa-sun' : t === 'dark' ? 'fa-moon' : 'fa-circle-half-stroke'} text-xs`}></i>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Search Bar */}
                <div className="relative">
                    <i className="fa-solid fa-search absolute left-4 top-1/2 -translate-y-1/2 opacity-50"></i>
                    <input 
                        type="text" 
                        placeholder="Search our menu..." 
                        value={searchQuery} 
                        onChange={e => setSearchQuery(e.target.value)}
                        className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-shadow bg-black/10 border border-current/20 focus:border-[#C0392B] placeholder-current/50 ${styles.text}`}
                    />
                </div>
            </header>

            {/* Categories */}
            <div className="flex gap-2 overflow-x-auto px-6 py-4 no-scrollbar">
                {availableCategories.map(cat => (
                    <button
                        key={cat} 
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-5 py-2.5 rounded-full text-sm font-bold shrink-0 transition-colors ${selectedCategory === cat ? styles.chipActive : styles.chip}`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* Menu Grid */}
            <main className="px-6 pt-2">
                {loading ? (
                    <div className="flex justify-center items-center py-20">
                        <div className="w-10 h-10 border-4 border-current/20 border-t-[#C0392B] rounded-full animate-spin"></div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredItems.map(item => renderVisualMenuItem(item))}
                    </div>
                )}
            </main>

            {/* Floating Call Waiter Button */}
            <div className="fixed bottom-6 left-0 right-0 px-6 z-40 flex justify-center pointer-events-none">
                <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleCallWaiter}
                    disabled={callingWaiter || callSuccess}
                    className={`pointer-events-auto shadow-[0_10px_40px_rgba(192,57,43,0.4)] rounded-full px-8 py-4 flex items-center gap-3 font-bold text-lg transition-all border-none cursor-pointer ${
                        callSuccess ? 'bg-green-600 text-white' : 'bg-[#C0392B] text-white hover:bg-red-700'
                    }`}
                >
                    {callingWaiter ? (
                        <i className="fa-solid fa-spinner fa-spin"></i>
                    ) : callSuccess ? (
                        <><i className="fa-solid fa-check"></i> Waiter Notified!</>
                    ) : (
                        <><i className="fa-solid fa-bell"></i> Call Waiter</>
                    )}
                </motion.button>
            </div>

            {/* Read-Only Modal for complex choices */}
            {selectedItemForModal && (
                <ItemCustomizationModal
                    item={selectedItemForModal as any}
                    onClose={() => setSelectedItemForModal(null)}
                    onAddToCart={() => setSelectedItemForModal(null)} 
                    sauces={sauces as any}
                    toppings={availableToppings as any}
                    viewOnlyMode={true}
                />
            )}
        </div>
    );
}
