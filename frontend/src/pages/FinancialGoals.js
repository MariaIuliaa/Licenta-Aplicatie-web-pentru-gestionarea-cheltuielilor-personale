import React, { useEffect, useState } from 'react';
import axios from 'axios';
import styles from '../css/FinancialGoals.module.css';
import { useNotifications } from './NotificationContext';

function FinancialGoals() {
    const [goals, setGoals] = useState([]);
    const [editingGoalId, setEditingGoalId] = useState(null);
    const [editFields, setEditFields] = useState({});
    const [savingsPerMonth, setSavingsPerMonth] = useState([]);
    const [extraSavings, setExtraSavings] = useState(0);
    const { setNotificationCount } = useNotifications();

    const token = localStorage.getItem('token');

    useEffect(() => {
        const init = async () => {
            await refreshGoalData();
        };
        init();
    }, []);

    const updateProgress = async () => {
        try {
            const response = await axios.post('https://maria/api/update_goal_progress', {}, {
                headers: { Authorization: `Token ${token}` }
            });

            setExtraSavings(response.data.extra_savings || 0);
        } catch (error) {
            console.error("Eroare la actualizarea progresului:", error);
        }
    };

    const fetchGoals = async () => {
        try {
            const response = await axios.get('https://maria/api/financial_goals', {
                headers: { Authorization: `Token ${token}` }
            });
            setGoals(response.data);
        } catch (error) {
            console.error('Error fetching goals:', error);
        }
    };

    const fetchMonthlySavings = async () => {
        try {
            const response = await axios.get('https://maria/api/monthly_savings', {
                headers: { Authorization: `Token ${token}` }
            });
            setSavingsPerMonth(response.data);
        } catch (error) {
            console.error("Eroare la preluarea economiilor lunare:", error);
        }
    };

    const fetchUnreadNotificationCount = async () => {
        try {
            const response = await axios.get('https://maria/api/unread_notifications', {
                headers: { Authorization: `Token ${token}` }
            });
            setNotificationCount(response.data.unread_count);
        } catch (error) {
            console.error('Eroare la actualizarea contorului de notificări:', error);
        }
    };

    const sendGoalNotifications = async () => {
        try {
            await axios.post('https://maria/api/notify_goal_completion', {}, {
                headers: { Authorization: `Token ${token}` }
            });
        } catch (error) {
            console.error("Eroare la trimiterea notificărilor pentru obiective:", error);
        }
    };

    const refreshGoalData = async () => {
        await updateProgress();
        await sendGoalNotifications();
        await fetchGoals();
        await fetchMonthlySavings();
        await fetchUnreadNotificationCount();
    };

    const handleEdit = (goal) => {
        setEditingGoalId(goal.id);
        setEditFields({
            target_amount: goal.target_amount,
            name: goal.name
        });
    };

    const handleUpdate = async (goalId) => {
        try {
            await axios.put(`https://maria/api/financial_goals/${goalId}/update`, editFields, {
                headers: { Authorization: `Token ${token}` }
            });
            setEditingGoalId(null);
            setEditFields({});
            await refreshGoalData();
        } catch (error) {
            console.error('Error updating goal:', error);
        }
    };

    const handleDelete = async (goalId) => {
        if (!window.confirm("Ești sigur că vrei să ștergi acest obiectiv?")) return;
        try {
            await axios.delete(`https://maria/api/financial_goals/${goalId}/delete`, {
                headers: { Authorization: `Token ${token}` }
            });
            await refreshGoalData();
        } catch (error) {
            console.error('Eroare la ștergerea obiectivului:', error);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await axios.post('https://maria/api/financial_goals', editFields, {
                headers: { Authorization: `Token ${token}` }
            });
            setEditFields({});
            await refreshGoalData();
        } catch (error) {
            console.error("Eroare la adăugarea obiectivului:", error);
        }
    };

    const completedGoals = goals.filter(goal => goal.completed).length;


    const totalSavings = savingsPerMonth.reduce(
        (sum, item) => sum + parseFloat(item.savings || 0),
        0
    );

    const totalAllocatedToGoals = goals.reduce(
        (sum, goal) => sum + parseFloat(goal.current_progress || 0),
        0
    );

    const calculatedRemainingSavings = Math.max(totalSavings - totalAllocatedToGoals, 0);

    return (
        <div className={styles.goalsPage}>
            <div className={styles.goalsIntro}>
                <h1>Obiective financiare</h1>
            </div>

            <div className={styles.summaryGrid}>
                <div className={styles.summaryCard}>
                    <span className={styles.summaryLabel}>Obiective active</span>
                    <strong className={styles.summaryValue}>{goals.length}</strong>
                    {/* <p className={styles.summaryText}>Numărul total de obiective financiare create.</p> */}
                </div>

                <div className={styles.summaryCard}>
                    <span className={styles.summaryLabel}>Obiective finalizate</span>
                    <strong className={styles.summaryValue}>{completedGoals}</strong>
                    {/* <p className={styles.summaryText}>Obiective care au atins deja suma țintă.</p> */}
                </div>

                <div className={styles.summaryCard}>
                    <span className={styles.summaryLabel}>Luni cu economii</span>
                    <strong className={styles.summaryValue}>{savingsPerMonth.length}</strong>
                    {/* <p className={styles.summaryText}>Perioade în care există buget, cheltuieli și economii calculate.</p> */}
                </div>

                <div className={styles.summaryCard}>
                    <span className={styles.summaryLabel}>Economii rămase</span>
                    <strong className={styles.summaryValue}>{calculatedRemainingSavings} lei</strong>
                </div>
            </div>

            <div className={styles.formCard}>
                <h3>Adaugă un obiectiv nou</h3>
                <form className={styles.addForm} onSubmit={handleCreate}>
                    <input
                        type="number"
                        placeholder="Suma țintă"
                        value={editFields.target_amount || ''}
                        onChange={(e) => setEditFields({ ...editFields, target_amount: e.target.value })}
                        required
                    />
                    <input
                        type="text"
                        placeholder="Descriere"
                        value={editFields.name || ''}
                        onChange={(e) => setEditFields({ ...editFields, name: e.target.value })}
                        required
                    />
                    <button type="submit">Adaugă obiectiv</button>
                </form>
            </div>

            <div className={styles.contentGrid}>
                <div className={styles.goalsSection}>
                    <div className={styles.sectionHeader}>
                        <h3>Obiectivele tale</h3>
                        {/* <span>{goals.length} înregistrări</span> */}
                    </div>

                    <div className={styles.goalsList}>
                        {goals.length === 0 ? (
                            <div className={styles.emptyState}>Nu ai obiective setate.</div>
                        ) : (
                            goals.map((goal) => {
                                const progressPercent = Math.min(
                                    (parseFloat(goal.current_progress) / parseFloat(goal.target_amount)) * 100,
                                    100
                                ).toFixed(0);

                                const isEditing = editingGoalId === goal.id;

                                return (
                                    <div key={goal.id} className={styles.goalCard}>
                                        {isEditing ? (
                                            <div className={styles.editCardFields}>
                                                <input
                                                    type="number"
                                                    value={editFields.target_amount || ''}
                                                    onChange={(e) => setEditFields({ ...editFields, target_amount: e.target.value })}
                                                />
                                                <input
                                                    type="text"
                                                    value={editFields.name || ''}
                                                    onChange={(e) => setEditFields({ ...editFields, name: e.target.value })}
                                                />
                                                <div className={styles.goalActions}>
                                                    <button onClick={() => handleUpdate(goal.id)}>Salvează</button>
                                                    <button
                                                        type="button"
                                                        className={styles.secondaryButton}
                                                        onClick={() => setEditingGoalId(null)}
                                                    >
                                                        Anulează
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <div className={styles.goalTopRow}>
                                                    <h4>{goal.name}</h4>
                                                    <span className={styles.goalPercent}>{progressPercent}%</span>
                                                </div>

                                                <p className={styles.goalProgressText}>
                                                    Progres: {goal.current_progress} / {goal.target_amount} lei
                                                </p>

                                                <div className={styles.progressBarContainer}>
                                                    <div
                                                        className={`${styles.progressBarFill} ${goal.completed ? styles.completedBar : ''}`}
                                                        style={{ width: `${progressPercent}%` }}
                                                    />
                                                </div>

                                                {goal.completed && <p className={styles.completed}>Finalizat 🎉</p>}

                                                <div className={styles.goalActions}>
                                                    <button onClick={() => handleEdit(goal)}>Editează</button>
                                                    <button
                                                        className={styles.deleteButton}
                                                        onClick={() => handleDelete(goal.id)}
                                                    >
                                                        Șterge
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                <div className={styles.savingsSection}>
                    <div className={styles.sectionHeader}>
                        <h3>Economii lunare</h3>
                        {/* <span>Buget • Cheltuieli • Economii</span> */}
                    </div>

                    <div className={styles.savingsScrollArea}>
                        <div className={styles.savingsGrid}>
                            {savingsPerMonth.length > 0 ? (
                                savingsPerMonth.map((item, index) => (
                                    <div key={index} className={styles.savingsCard}>
                                        <strong className={styles.savingsMonth}>
                                            {new Date(item.year, item.month - 1)
                                                .toLocaleString('ro-RO', { month: 'long', year: 'numeric' })
                                                .replace(/^\w/, c => c.toUpperCase())}
                                        </strong>

                                        <div className={styles.savingsStats}>
                                            <p><span>Buget</span><strong>{item.budget} lei</strong></p>
                                            <p><span>Cheltuieli</span><strong>{item.expenses} lei</strong></p>
                                            <p><span>Economii</span><strong>{item.savings} lei</strong></p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className={styles.emptyState}>Nu există economii lunare disponibile.</div>
                            )}
                        </div>
                    </div>

                    {extraSavings > 0 && (
                        <div className={styles.extraBox}>
                            Economii rămase după atingerea obiectivului: <strong>{extraSavings} lei</strong>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default FinancialGoals;