import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import styles from '../css/Edit.module.css';
import { useNotifications } from '../pages/NotificationContext';

function Edit() {
    const [expenses, setExpenses] = useState([]);
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [months, setMonths] = useState([]);
    const monthRef = useRef(null);
    const currentYear = new Date().getFullYear();
    const { setNotificationCount } = useNotifications();

    useEffect(() => {
        const generateMonths = () => {
            const list = [];
            const current = new Date();
            const end = new Date(2024, 6);

            while (current >= end) {
                const value = current.toISOString().slice(0, 7);
                const rawName = current.toLocaleString('ro-RO', { month: 'long' });
                const name = rawName.charAt(0).toUpperCase() + rawName.slice(1);
                const year = current.getFullYear();
                const label = year === currentYear ? name : `${name} ${year}`;
                list.push({ value, label });
                current.setMonth(current.getMonth() - 1);
            }

            return list;
        };

        setMonths(generateMonths());
    }, [currentYear]);

    useEffect(() => {
        fetchExpenses();
    }, [selectedMonth]);

    const fetchExpenses = async () => {
        const token = localStorage.getItem('token');
        try {
            const response = await axios.get('https://maria/api/expenses', {
                headers: { Authorization: `Token ${token}` }
            });
            setExpenses(response.data);
        } catch (error) {
            console.error('Eroare la încărcarea cheltuielilor:', error);
        }
    };

    const handleEdit = (expense) => {
        setSelectedExpense(expense);
        setShowModal(true);
    };

    const handleDelete = async (expenseId) => {
        const token = localStorage.getItem('token');
        try {
            await axios.delete(`https://maria/api/expenses/${expenseId}/delete`, {
                headers: { Authorization: `Token ${token}` }
            });

            await axios.post('https://maria/api/update_goal_progress', {}, {
                headers: { Authorization: `Token ${token}` }
            });

            await axios.post('https://maria/api/notify_goal_completion', {}, {
                headers: { Authorization: `Token ${token}` }
            });

            const notifRes = await axios.get('https://maria/api/unread_notifications', {
                headers: { Authorization: `Token ${token}` }
            });
            setNotificationCount(notifRes.data.unread_count);

            fetchExpenses();
        } catch (error) {
            console.error('Eroare la ștergerea cheltuielii sau notificări:', error);
        }
    };

    const handleModalClose = () => setShowModal(false);

    const handleSaveChanges = async (expenseData) => {
        const token = localStorage.getItem('token');
        try {
            const response = await axios.put(`https://maria/api/expenses/${expenseData.id}/update`, expenseData, {
                headers: {
                    Authorization: `Token ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            if (response.status === 200) {
                setShowModal(false);
                fetchExpenses();
            }
        } catch (error) {
            console.error('Eroare la actualizare:', error);
        }
    };

    const filteredExpenses = expenses.filter(exp => {
        const expMonth = exp.date.slice(0, 7);
        const monthMatch = selectedMonth ? expMonth === selectedMonth : true;

        const search = searchTerm.toLowerCase();
        const searchMatch =
            exp.description?.toLowerCase().includes(search) ||
            exp.category?.toLowerCase().includes(search) ||
            exp.payment_method?.toLowerCase().includes(search) ||
            exp.amount?.toString().includes(search) ||
            exp.date?.includes(search);

        return monthMatch && searchMatch;
    });

    return (
        <div className={styles.editPage}>
            <div className={styles.editIntro}>
                <h1>Editează cheltuielile</h1>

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
                <div className={styles.monthContainerWrapper}>
                    <div className={styles.monthContainer} ref={monthRef}>
                        <button
                            className={`${styles.monthButton} ${selectedMonth === null ? styles.activeMonth : ''}`}
                            onClick={() => setSelectedMonth(null)}
                        >
                            Toate
                        </button>

                        {months.map((month, index) => (
                            <button
                                key={index}
                                className={`${styles.monthButton} ${selectedMonth === month.value ? styles.activeMonth : ''}`}
                                onClick={() => setSelectedMonth(month.value)}
                            >
                                {month.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className={styles.expenseList}>
                {filteredExpenses.length > 0 ? (
                    filteredExpenses.map((expense, index) => (
                        <div key={index} className={styles.expenseCard}>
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

                            <div className={styles.expenseActions}>
                                <div className={styles.expenseAmount}>- {expense.amount} lei</div>
                                <div className={styles.actionButtons}>
                                    <button onClick={() => handleEdit(expense)} className={styles.editButton}>Edit</button>
                                    <button onClick={() => handleDelete(expense.id)} className={styles.deleteButton}>Delete</button>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className={styles.emptyState}>
                        Nu există cheltuieli care să corespundă filtrului selectat.
                    </div>
                )}
            </div>

            {showModal && (
                <Modal
                    expense={selectedExpense}
                    onClose={handleModalClose}
                    onSave={handleSaveChanges}
                />
            )}
        </div>
    );
}

function Modal({ expense, onClose, onSave }) {
    const [formData, setFormData] = useState({ ...expense });

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        onSave(formData);
    };

    return (
        <div className={styles.modal}>
            <div className={styles.modalContent}>
                <button className={styles.close} onClick={onClose}>&times;</button>
                <h3>Editează cheltuiala</h3>
                <form onSubmit={handleSubmit}>
                    <input type="text" name="category" value={formData.category} onChange={handleChange} placeholder="Categorie" />
                    <input type="number" name="amount" value={formData.amount} onChange={handleChange} placeholder="Suma" />
                    <input type="date" name="date" value={formData.date} onChange={handleChange} />
                    <input type="text" name="description" value={formData.description} onChange={handleChange} placeholder="Descriere" />
                    <select name="payment_method" value={formData.payment_method} onChange={handleChange}>
                        <option value="">Alege Metoda de Plată</option>
                        <option value="cash">Cash</option>
                        <option value="card">Card</option>
                        <option value="bank_transfer">Transfer Bancar</option>
                    </select>
                    <button type="submit">Save Changes</button>
                </form>
            </div>
        </div>
    );
}

export default Edit;