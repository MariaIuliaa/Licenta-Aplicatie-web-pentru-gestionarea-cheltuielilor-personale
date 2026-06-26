import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import styles from '../css/Dashboard.module.css';

function Dashboard() {
    const [expenses, setExpenses] = useState([]);
    const [displayExpenses, setDisplayExpenses] = useState([]);
    const [budget, setBudget] = useState('');
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();
    const [showBudgetReminderModal, setShowBudgetReminderModal] = useState(false);

    const totalMonthlyAmount = expenses
        .filter(exp => {
            const date = new Date(exp.date);
            return date.getMonth() + 1 === month && date.getFullYear() === year;
        })
        .reduce((acc, expense) => acc + parseFloat(expense.amount), 0);

    useEffect(() => {
        const fetchExpensesAndBudget = async () => {
            const token = localStorage.getItem('token');

            try {
                const response = await axios.get('https://maria/api/mydashboard', {
                    headers: { Authorization: `Token ${token}` }
                });

                const sortedExpenses = response.data.sort((a, b) => new Date(b.date) - new Date(a.date));
                setExpenses(sortedExpenses);
                setDisplayExpenses(sortedExpenses.slice(0, 4));
            } catch (error) {
                console.error('Failed to fetch expenses:', error);
            }

            try {
                const budgetRes = await axios.get(`https://maria/api/monthly_budget?month=${month}&year=${year}`, {
                    headers: { Authorization: `Token ${token}` }
                });

                if (budgetRes.data?.amount) {
                    setBudget(budgetRes.data.amount);
                    localStorage.setItem('budget', budgetRes.data.amount);
                    setShowBudgetReminderModal(false);
                } else {
                    setBudget('');
                    setShowBudgetReminderModal(true);
                }
            } catch (error) {
                if (error.response?.status === 404) {
                    setBudget('');
                    localStorage.removeItem('budget');
                    setShowBudgetReminderModal(true);
                } else {
                    console.error('Failed to fetch budget:', error);
                }
            }
        };

        fetchExpensesAndBudget();
    }, [month, year]);

    const handleBudgetChange = (e) => setBudget(e.target.value);
    const handleMonthChange = (e) => setMonth(Number(e.target.value));
    const handleYearChange = (e) => setYear(Number(e.target.value));

    const handleSetBudget = async () => {
        setShowModal(false);
        const token = localStorage.getItem('token');

        try {
            const response = await axios.post('https://maria/api/monthly_budget', {
                amount: budget,
                month,
                year
            }, {
                headers: { Authorization: `Token ${token}` }
            });

            localStorage.setItem('budget', budget);
            console.log("Budget saved successfully:", response.data);


        } catch (error) {
            console.error('Failed to save budget:', error);
        }
    };



    const currentBudget = parseFloat(budget) || 0;
    const remainingAmount = currentBudget - totalMonthlyAmount;
    const isBudgetExceeded = currentBudget > 0 && totalMonthlyAmount > currentBudget;
    const budgetNotSet = !currentBudget;

    const currentMonthLabel = new Date(year, month - 1).toLocaleString('ro-RO', {
        month: 'long',
        year: 'numeric'
    });

    return (
        <div className={styles.dashboard}>
            <div className={styles.dashboardIntro}>
                <h1>Situația financiară</h1>

            </div>

            <div className={styles.topSection}>
                <div className={styles.cardWrapper}>
                    <div className={`${styles.balanceCard} ${isBudgetExceeded ? styles.negativeCard : ''}`}>
                        <h3 className={styles.cardTitle}>
                            {budgetNotSet ? 'Buget nesetat' : 'Rămas disponibil'}
                        </h3>

                        <p className={styles.cardAmount}>
                            {budgetNotSet ? '-' : `${remainingAmount} lei`}
                        </p>

                        <p className={styles.cardMonth}>
                            {budgetNotSet
                                ? 'Setează un buget pentru a vedea situația'
                                : currentMonthLabel}
                        </p>
                    </div>
                </div>

                <div className={styles.statsGrid}>
                    <div className={styles.infoCard}>
                        <span className={styles.infoLabel}>Bugetul lunii</span>
                        <strong className={styles.infoValue}>
                            {currentBudget > 0 ? `${currentBudget} lei` : 'Nesetat'}
                        </strong>

                    </div>

                    <div className={styles.infoCard}>
                        <span className={styles.infoLabel}>Cheltuieli totale</span>
                        <strong className={styles.infoValue}>
                            {totalMonthlyAmount} lei
                        </strong>
                        <p className={styles.infoText}>
                            {budgetNotSet
                                ? 'Totalul cheltuielilor din luna selectată.'
                                : (isBudgetExceeded
                                    ? 'Cheltuielile au depășit bugetul stabilit.'
                                    : 'Totalul cheltuielilor din această lună.')}
                        </p>
                    </div>
                </div>
            </div>

            <div className={styles.actionsRow}>
                <button
                    className={styles.dashboardButton}
                    onClick={() => navigate('/add_expense')}
                >
                    Adaugă cheltuieli
                </button>

                <button
                    className={`${styles.dashboardButton} ${styles.secondaryAction}`}
                    onClick={() => setShowModal(true)}
                >
                    Setează Buget
                </button>
            </div>
            {showBudgetReminderModal && (
                <div
                    className={styles.dashboardModalOverlay}
                    onClick={(e) => {
                        if (e.target.classList.contains(styles.dashboardModalOverlay)) {
                            setShowBudgetReminderModal(false);
                        }
                    }}
                >
                    <div className={styles.dashboardModalContent}>
                        <button
                            className={styles.closeButton}
                            onClick={() => setShowBudgetReminderModal(false)}
                        >
                            ×
                        </button>

                        <h2>Buget lunar nesetat</h2>
                        <p>
                            Nu ai setat încă bugetul pentru luna {currentMonthLabel}.

                        </p>

                        <button
                            className={styles.button}
                            onClick={() => {
                                setShowBudgetReminderModal(false);
                                setShowModal(true);
                            }}
                        >
                            Setează buget
                        </button>
                    </div>
                </div>
            )}
            {showModal && (
                <div
                    className={styles.dashboardModalOverlay}
                    onClick={(e) => {
                        if (e.target.classList.contains(styles.dashboardModalOverlay)) setShowModal(false);
                    }}
                >
                    <div className={styles.dashboardModalContent}>
                        <button className={styles.closeButton} onClick={() => setShowModal(false)}>×</button>
                        <h2>Setează Buget</h2>

                        <select value={month} onChange={handleMonthChange}>
                            {[...Array(12)].map((_, i) => (
                                <option key={i + 1} value={i + 1}>
                                    {new Date(0, i).toLocaleString('ro-RO', { month: 'long' })}
                                </option>
                            ))}
                        </select>

                        <input
                            type="number"
                            value={year}
                            onChange={handleYearChange}
                            placeholder="Anul"
                        />

                        <input
                            type="number"
                            value={budget}
                            onChange={handleBudgetChange}
                            placeholder="Introduceți bugetul"
                        />

                        <button className={styles.button} onClick={handleSetBudget}>
                            Salvează Buget
                        </button>
                    </div>
                </div>
            )}


            <div className={styles.expensePreview}>
                {displayExpenses.length > 0 ? (
                    displayExpenses.map((expense, index) => (
                        <div key={index} className={styles.expenseCard}>
                            <div className={styles.categoryDate}>
                                <p className={styles.category}>{expense.category}</p>
                                <p className={styles.date}>{expense.date}</p>
                            </div>
                            <p className={styles.amount}>{expense.amount} lei</p>
                        </div>
                    ))
                ) : (
                    <div className={styles.emptyState}>
                        Nu există încă cheltuieli afișate pentru preview.
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;