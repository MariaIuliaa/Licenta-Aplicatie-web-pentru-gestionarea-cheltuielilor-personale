import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import styles from '../css/Statistics.module.css';

ChartJS.register(ArcElement, Tooltip, Legend);
ChartJS.defaults.font.family = "'Inter', 'Arial', sans-serif";
ChartJS.defaults.font.size = 15;
ChartJS.defaults.color = '#24344d';

function ExpenseStats() {
    const [categories, setCategories] = useState([]);
    const [amounts, setAmounts] = useState([]);
    const [totalCategories, setTotalCategories] = useState([]);
    const [totalAmounts, setTotalAmounts] = useState([]);
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
    const monthRef = useRef(null);

    useEffect(() => {
        const token = localStorage.getItem('token');

        const fetchMonthlyExpenses = async () => {
            const response = await axios.get(`https://maria/api/expense_stats?month=${selectedMonth}`, {
                headers: { Authorization: `Token ${token}` }
            });
            const categoryData = response.data.reduce((acc, expense) => {
                acc[expense.category] = (acc[expense.category] || 0) + parseFloat(expense.total);
                return acc;
            }, {});
            setCategories(Object.keys(categoryData));
            setAmounts(Object.values(categoryData));
        };

        const fetchTotalExpenses = async () => {
            const response = await axios.get(`https://maria/api/expense_stats`, {
                headers: { Authorization: `Token ${token}` }
            });
            const totalCategoryData = response.data.reduce((acc, expense) => {
                acc[expense.category] = (acc[expense.category] || 0) + parseFloat(expense.total);
                return acc;
            }, {});
            setTotalCategories(Object.keys(totalCategoryData));
            setTotalAmounts(Object.values(totalCategoryData));
        };

        fetchMonthlyExpenses();
        fetchTotalExpenses();
    }, [selectedMonth]);

    const months = [];
    const today = new Date();
    let year = today.getFullYear();
    let month = today.getMonth() + 1;

    while (year > 2024 || (year === 2024 && month >= 6)) {
        const monthValue = `${year}-${month.toString().padStart(2, '0')}`;
        const rawName = new Date(year, month - 1).toLocaleString('ro-RO', { month: 'long' });
        const monthName = rawName.charAt(0).toUpperCase() + rawName.slice(1);

        months.push({ value: monthValue, label: `${monthName} ${year}` });
        month--;
        if (month < 1) {
            month = 12;
            year--;
        }
    }

    const handleScroll = (direction) => {
        if (monthRef.current) {
            const { scrollLeft, clientWidth } = monthRef.current;
            const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
            monthRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
        }
    };

    const backgroundColors = ['#FF6384', '#36A2EB', '#FFCE56', '#E7E9ED', '#4BC0C0', '#A78BFA'];
    const hoverBackgroundColors = ['#FF6384', '#36A2EB', '#FFCE56', '#E7E9ED', '#4BC0C0', '#8B5CF6'];

    const dataByMonth = {
        labels: categories,
        datasets: [{
            data: amounts,
            backgroundColor: backgroundColors,
            hoverBackgroundColor: hoverBackgroundColors,
            borderWidth: 2,
            borderColor: '#ffffff'
        }]
    };

    const totalData = {
        labels: totalCategories,
        datasets: [{
            data: totalAmounts,
            backgroundColor: backgroundColors,
            hoverBackgroundColor: hoverBackgroundColors,
            borderWidth: 2,
            borderColor: '#ffffff'
        }]
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    color: '#24344d',
                    font: {
                        family: "'Inter', 'Arial', sans-serif",
                        size: 15,
                        weight: '600'
                    },
                    padding: 18,
                    boxWidth: 18,
                    boxHeight: 10
                }
            },
            title: { display: false }
        }
    };

    const currentMonthLabel = months.find(m => m.value === selectedMonth)?.label || selectedMonth;
    const monthlyTotal = amounts.reduce((sum, value) => sum + Number(value), 0);
    const overallTotal = totalAmounts.reduce((sum, value) => sum + Number(value), 0);
    const topMonthlyCategoryIndex = amounts.length > 0 ? amounts.indexOf(Math.max(...amounts)) : -1;
    const topMonthlyCategory = topMonthlyCategoryIndex >= 0 ? categories[topMonthlyCategoryIndex] : '—';

    return (
        <div className={styles.statsPage}>
            <div className={styles.statsIntro}>
                <h1>Analiza financiară</h1>
            </div>

            <div className={styles.summaryGrid}>
                <div className={styles.summaryCard}>
                    <span className={styles.summaryLabel}>Luna selectată</span>
                    <strong className={styles.summaryValue}>{currentMonthLabel}</strong>
                    <p className={styles.summaryText}>Vizualizare activă pentru analiza lunară.</p>
                </div>

                <div className={styles.summaryCard}>
                    <span className={styles.summaryLabel}>Total luna selectată</span>
                    <strong className={styles.summaryValue}>{monthlyTotal.toFixed(2)} lei</strong>
                    <p className={styles.summaryText}>Valoarea totală a cheltuielilor din luna aleasă.</p>
                </div>

                <div className={styles.summaryCard}>
                    <span className={styles.summaryLabel}>Categorie dominantă</span>
                    <strong className={styles.summaryValue}>{topMonthlyCategory}</strong>
                    <p className={styles.summaryText}>Categoria cu cea mai mare pondere în luna selectată.</p>
                </div>

                <div className={styles.summaryCard}>
                    <span className={styles.summaryLabel}>Total general</span>
                    <strong className={styles.summaryValue}>{overallTotal.toFixed(2)} lei</strong>
                    <p className={styles.summaryText}>Totalul cheltuielilor înregistrate până acum.</p>
                </div>
            </div>

            <div className={styles.monthSection}>
                <div className={styles.monthScroll}>
                    <button onClick={() => handleScroll('left')} className={styles.scrollButton}>&lt;</button>

                    <div className={styles.monthContainerWrapper}>
                        <div ref={monthRef} className={styles.monthContainer}>
                            {months.map((month, index) => (
                                <button
                                    key={index}
                                    className={`${styles.monthButton} ${month.value === selectedMonth ? styles.activeMonth : ''}`}
                                    onClick={() => setSelectedMonth(month.value)}
                                >
                                    {month.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button onClick={() => handleScroll('right')} className={styles.scrollButton}>&gt;</button>
                </div>
            </div>

            <div className={styles.columns}>
                <div className={styles.chartCard}>
                    <div className={styles.chartHeader}>
                        <h3>Distribuția pe luna selectată</h3>
                        <span>{currentMonthLabel}</span>
                    </div>
                    <div className={styles.chartWrapper}>
                        <Pie data={dataByMonth} options={options} />
                    </div>
                </div>

                <div className={styles.chartCard}>
                    <div className={styles.chartHeader}>
                        <h3>Totalul cheltuielilor</h3>
                        <span>Toate lunile</span>
                    </div>
                    <div className={styles.chartWrapper}>
                        <Pie data={totalData} options={options} />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ExpenseStats;