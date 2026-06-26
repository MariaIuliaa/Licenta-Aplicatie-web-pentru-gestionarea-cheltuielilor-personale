import React, { useState, useEffect } from 'react';
import axios from 'axios';
import styles from '../css/Account.module.css';

function Account() {
    const [userData, setUserData] = useState({});

    useEffect(() => {
        const fetchUserData = async () => {
            const token = localStorage.getItem('token');
            const response = await axios.get('https://maria/api/user_details', {
                headers: { Authorization: `Token ${token}` }
            });
            setUserData(response.data);
        };

        fetchUserData();
    }, []);

    const initials = `${userData.first_name?.[0] || ''}${userData.last_name?.[0] || ''}`.toUpperCase() || 'U';

    return (
        <div className={styles.accountPage}>
            <div className={styles.accountIntro}>
                <h1>Contul meu</h1>
            </div>

            <div className={styles.accountLayout}>
                <div className={styles.profileCard}>
                    <div className={styles.avatar}>{initials}</div>
                    <h2 className={styles.profileName}>
                        {userData.first_name || userData.last_name
                            ? `${userData.first_name || ''} ${userData.last_name || ''}`.trim()
                            : 'Utilizator'}
                    </h2>
                    <p className={styles.profileUsername}>@{userData.username || 'username'}</p>

                    <div className={styles.statusBox}>
                        <span className={styles.statusDot}></span>
                        <span>Cont activ</span>
                    </div>
                </div>

                <div className={styles.detailsCard}>
                    <h3>Informații personale</h3>

                    <div className={styles.detailsGrid}>
                        <div className={styles.detailItem}>
                            <span className={styles.detailLabel}>Utilizator</span>
                            <strong className={styles.detailValue}>{userData.username || '-'}</strong>
                        </div>

                        <div className={styles.detailItem}>
                            <span className={styles.detailLabel}>Email</span>
                            <strong className={styles.detailValue}>{userData.email || '-'}</strong>
                        </div>

                        <div className={styles.detailItem}>
                            <span className={styles.detailLabel}>Prenume</span>
                            <strong className={styles.detailValue}>{userData.first_name || '-'}</strong>
                        </div>

                        <div className={styles.detailItem}>
                            <span className={styles.detailLabel}>Nume</span>
                            <strong className={styles.detailValue}>{userData.last_name || '-'}</strong>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Account;