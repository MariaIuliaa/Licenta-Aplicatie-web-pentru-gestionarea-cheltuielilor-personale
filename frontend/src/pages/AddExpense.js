import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import styles from '../css/AddExpense.module.css';
import Papa from 'papaparse';
import { useNotifications } from '../pages/NotificationContext';

function AddExpense() {
    const [expenses, setExpenses] = useState([]);
    const [months, setMonths] = useState([]);
    const [newExpense, setNewExpense] = useState({
        amount: '',
        date: '',
        category: '',
        description: '',
        payment_method: ''
    });
    const [showModal, setShowModal] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [showExportMenu, setShowExportMenu] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showBudgetExceededModal, setShowBudgetExceededModal] = useState(false);
    const [budgetExceededMessage, setBudgetExceededMessage] = useState('');
    const { setNotificationCount } = useNotifications();

    const exportMenuRef = useRef(null);
    const monthRef = useRef(null);
    const currentYear = new Date().getFullYear();

    useEffect(() => {
        const generatedMonths = [];
        const today = new Date();
        const endDate = new Date(2024, 6, 1);
        let current = new Date(today.getFullYear(), today.getMonth(), 1);

        while (current >= endDate) {
            const rawName = current.toLocaleString('ro-RO', { month: 'long' });
            const monthName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
            const year = current.getFullYear();
            generatedMonths.push(year === currentYear ? monthName : `${monthName} ${year}`);
            current.setMonth(current.getMonth() - 1);
        }
        setMonths(generatedMonths);
    }, [currentYear]);

    useEffect(() => {
        const fetchExpenses = async () => {
            const token = localStorage.getItem('token');
            const response = await axios.get('https://maria/api/expenses', {
                headers: { Authorization: `Token ${token}` }
            });
            setExpenses(response.data);
        };
        fetchExpenses();
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
                setShowExportMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const getMonthName = (date) => {
        const dateObj = new Date(date);
        const rawName = dateObj.toLocaleString('ro-RO', { month: 'long' });
        const monthName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
        const year = dateObj.getFullYear();
        return year === currentYear ? monthName : `${monthName} ${year}`;
    };

    const filteredExpenses = expenses.filter(exp => {
        const monthMatch = selectedMonth ? getMonthName(exp.date) === selectedMonth : true;
        const search = searchTerm.toLowerCase();
        const searchMatch =
            exp.description?.toLowerCase().includes(search) ||
            exp.category?.toLowerCase().includes(search) ||
            exp.payment_method?.toLowerCase().includes(search) ||
            exp.amount?.toString().includes(search) ||
            exp.date?.includes(search);
        return monthMatch && searchMatch;
    });

    const handleInputChange = e => setNewExpense({ ...newExpense, [e.target.name]: e.target.value });

    const handleScroll = dir => {
        monthRef.current?.scrollBy({
            left: dir === 'left' ? -300 : 300,
            behavior: 'smooth'
        });
    };

    const handleExport = (allData = true) => {
        const data = allData ? expenses : expenses.filter(exp => getMonthName(exp.date) === selectedMonth);
        const csv = Papa.unparse(data);
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `expenses-${allData ? 'all' : selectedMonth}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    const checkBudgetAfterAdd = async (updatedExpenses, addedExpense) => {
        const token = localStorage.getItem('token');

        if (!token || token === 'undefined') return;
        if (!addedExpense?.date) return;

        const expenseDate = new Date(addedExpense.date);
        const expenseMonth = expenseDate.getMonth() + 1;
        const expenseYear = expenseDate.getFullYear();

        try {
            const budgetRes = await axios.get(
                `https://maria/api/monthly_budget?month=${expenseMonth}&year=${expenseYear}`,
                {
                    headers: { Authorization: `Token ${token}` }
                }
            );

            const budgetAmount = parseFloat(budgetRes.data?.amount || 0);

            if (!budgetAmount || budgetAmount <= 0) return;

            const totalForMonth = updatedExpenses
                .filter(exp => {
                    const date = new Date(exp.date);
                    return (
                        date.getMonth() + 1 === expenseMonth &&
                        date.getFullYear() === expenseYear
                    );
                })
                .reduce((acc, exp) => acc + parseFloat(exp.amount || 0), 0);

            if (totalForMonth > budgetAmount) {


                await axios.post(
                    'https://maria/api/notifications',
                    {
                        message: `Ai depășit bugetul stabilit de ${Math.round(budgetAmount)} lei!`
                    },
                    {
                        headers: { Authorization: `Token ${token}` }
                    }
                );

                const unreadRes = await axios.get('https://maria/api/unread_notifications', {
                    headers: { Authorization: `Token ${token}` }
                });

                setNotificationCount(unreadRes.data.unread_count);


                setBudgetExceededMessage(
                    `Ai depășit bugetul lunii! Ai cheltuit ${totalForMonth} lei din ${budgetAmount} lei.`
                );
                setShowBudgetExceededModal(true);
            }
        } catch (error) {
            if (error.response?.status === 404) {
                console.log('Nu există buget setat pentru luna acestei cheltuieli.');
            } else {
                console.error('Eroare la verificarea bugetului:', error);
            }
        }
    };
    const handleSubmit = async e => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        try {
            const res = await axios.post('https://maria/api/add_expense', newExpense, {
                headers: { Authorization: `Token ${token}` }
            });

            const updatedExpenses = [res.data, ...expenses];

            setExpenses(updatedExpenses);
            setNewExpense({
                amount: '',
                date: '',
                category: '',
                description: '',
                payment_method: ''
            });

            setShowModal(false);

            await checkBudgetAfterAdd(updatedExpenses, res.data);

        } catch (err) {
            console.error('Add error:', err);
        }
    };

    const openExpenseDetails = (expense) => {
        setSelectedExpense(expense);
        setShowDetailsModal(true);
    };

    return (
        <div className={styles.addExpensePage}>
            <div className={styles.pageIntro}>
                <h1>Adaugă și vizualizează cheltuieli</h1>
            </div>

            <div className={styles.topActions}>
                <button className={styles.addButton} onClick={() => setShowModal(true)}>
                    ➕ Adaugă cheltuială
                </button>
            </div>

            <div className={styles.searchSection}>
                <input
                    type="text"
                    placeholder="Caută după orice câmp (ex: Lidl, 2025-04-01, card)"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={styles.searchBar}
                />
            </div>

            <div className={styles.monthScroll}>
                <button onClick={() => handleScroll('left')} className={styles.scrollButton}>&lt;</button>

                <div className={styles.monthContainerWrapper}>
                    <div className={styles.monthContainer} ref={monthRef}>
                        <button
                            className={`${styles.monthButton} ${selectedMonth === '' ? styles.activeMonth : ''}`}
                            onClick={() => setSelectedMonth('')}
                        >
                            Toate
                        </button>

                        {months.map((month, idx) => (
                            <button
                                key={idx}
                                className={`${styles.monthButton} ${selectedMonth === month ? styles.activeMonth : ''}`}
                                onClick={() => setSelectedMonth(month)}
                            >
                                {month}
                            </button>
                        ))}
                    </div>
                </div>

                <button onClick={() => handleScroll('right')} className={styles.scrollButton}>&gt;</button>
            </div>

            <div className={styles.expenseList}>
                {filteredExpenses.length > 0 ? (
                    filteredExpenses.map((expense, index) => (
                        <div
                            key={index}
                            className={styles.expenseCard}
                            onClick={() => openExpenseDetails(expense)}
                        >
                            <div className={styles.expenseInfo}>
                                <div className={styles.expenseCategory}>{expense.category}</div>
                                <div className={styles.expenseMeta}>
                                    <span className={styles.expenseDate}>{expense.date}</span>
                                    {expense.payment_method && (
                                        <span className={styles.paymentMethod}>{expense.payment_method}</span>
                                    )}
                                </div>
                                {expense.description && (
                                    <div className={styles.expenseDescription}>{expense.description}</div>
                                )}
                            </div>

                            <div className={styles.expenseAmount}>- {expense.amount} lei</div>
                        </div>
                    ))
                ) : (
                    <div className={styles.emptyState}>
                        Nu există cheltuieli care să corespundă lunii selectate.
                    </div>
                )}
            </div>

            <div className={styles.floatingExport}>
                <button
                    className={styles.exportMenuButton}
                    onClick={() => setShowExportMenu(prev => !prev)}
                >
                    📦 Exportă
                </button>

                {showExportMenu && (
                    <div className={styles.exportDropdown} ref={exportMenuRef}>
                        <button onClick={() => handleExport(true)}>Exportă toate cheltuielile</button>

                        <div className={styles.exportDropdownDivider}></div>

                        <select
                            className={styles.monthDropdown}
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                        >
                            <option value="">Selectează luna</option>
                            {months.map((m, i) => (
                                <option key={i} value={m}>{m}</option>
                            ))}
                        </select>

                        <button onClick={() => handleExport(false)} disabled={!selectedMonth}>
                            Exportă luna selectată
                        </button>
                    </div>
                )}
            </div>

            {showModal && (
                <div className={styles.modal}>
                    <div className={styles.modalContent}>
                        <button className={styles.close} onClick={() => setShowModal(false)}>&times;</button>
                        <h3>Adaugă cheltuială</h3>

                        <form onSubmit={handleSubmit} className={styles.addExpenseForm}>
                            <input type="number" name="amount" value={newExpense.amount} onChange={handleInputChange} placeholder="Suma" />
                            <input type="date" name="date" value={newExpense.date} onChange={handleInputChange} />

                            <select name="category" value={newExpense.category} onChange={handleInputChange}>
                                <option value="">Selectează categorie</option>
                                <option value="Alimente">Alimente</option>
                                <option value="Transport">Transport</option>
                                <option value="Sanatate">Sănătate</option>
                                <option value="Intretinere">Întreținere</option>
                                <option value="Educatie">Educație</option>
                                <option value="Divertisment">Timp liber</option>
                                <option value="Facturi">Facturi</option>
                                <option value="Imbracaminte">Haine</option>
                                <option value="Altele">Altele</option>
                            </select>

                            <input type="text" name="description" value={newExpense.description} onChange={handleInputChange} placeholder="Descriere" />

                            <select name="payment_method" value={newExpense.payment_method} onChange={handleInputChange}>
                                <option value="">Alege metoda de plată</option>
                                <option value="cash">Cash</option>
                                <option value="card">Card</option>
                                <option value="bank_transfer">Transfer Bancar</option>
                            </select>

                            <button type="submit">Adaugă</button>
                        </form>
                    </div>
                </div>
            )}

            {showDetailsModal && selectedExpense && (
                <div className={styles.modal}>
                    <div className={styles.modalContent}>
                        <button className={styles.close} onClick={() => setShowDetailsModal(false)}>&times;</button>
                        <h3>Detalii cheltuială</h3>

                        <div className={styles.detailsList}>
                            <p><strong>Suma:</strong> {selectedExpense.amount} lei</p>
                            <p><strong>Dată:</strong> {selectedExpense.date}</p>
                            <p><strong>Categorie:</strong> {selectedExpense.category}</p>
                            <p><strong>Metodă de plată:</strong> {selectedExpense.payment_method}</p>
                            <p><strong>Descriere:</strong> {selectedExpense.description || '—'}</p>
                        </div>
                    </div>
                </div>
            )}
            {showBudgetExceededModal && (
                <div className={styles.modal}>
                    <div className={styles.modalContent}>
                        <button
                            className={styles.close}
                            onClick={() => setShowBudgetExceededModal(false)}
                        >
                            &times;
                        </button>

                        <h3>Atenție!</h3>
                        <p>{budgetExceededMessage}</p>

                        <button
                            type="button"
                            className={styles.confirmModalButton}
                            onClick={() => setShowBudgetExceededModal(false)}
                        >
                            Am înțeles
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AddExpense;