import React from 'react'

export default function InstitutionalHeader() {
    return (
        <header style={styles.header}>
            <div style={styles.headerContent}>
                <img
                    src="/img/msajce_logo.png"
                    alt="MSAJCE Institution Logo"
                    style={styles.headerImg}
                />
            </div>
        </header>
    )
}

const styles: Record<string, React.CSSProperties> = {
    header: {
        background: '#fff',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: 125,
        padding: '0 20px',
        borderBottom: '1px solid #eef0f2',
    },
    headerContent: {
        width: '100%',
        maxWidth: 1200,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
    },
    headerImg: {
        maxHeight: '110px',
        maxWidth: '100%',
        objectFit: 'contain',
    },
}
