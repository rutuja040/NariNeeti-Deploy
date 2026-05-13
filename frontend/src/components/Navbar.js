import { Link, useLocation } from 'react-router-dom'

export default function Navbar() {
  const { pathname } = useLocation()

  const links = [
    { to: '/',        label: 'Home'        },
    { to: '/predict', label: 'Predict'     },
    { to: '/trends',  label: 'Trends'      },
    { to: '/compare', label: 'Compare'     },
  ]

  return (
    <nav style={styles.nav}>
      <span style={styles.brand}>NariNeeti</span>
      <div style={styles.links}>
        {links.map(l => (
          <Link
            key={l.to}
            to={l.to}
            style={{
              ...styles.link,
              ...(pathname === l.to ? styles.active : {})
            }}
          >
            {l.label}
          </Link>
        ))}
      </div>
    </nav>
  )
}

const styles = {
  nav: {
    display        : 'flex',
    alignItems     : 'center',
    justifyContent : 'space-between',
    padding        : '14px 32px',
    background     : '#1A3C6E',
    color          : '#fff',
  },
  brand: {
    fontSize  : 20,
    fontWeight: 700,
    color     : '#fff',
  },
  links: { display: 'flex', gap: 24 },
  link : {
    color         : '#B5D4F4',
    textDecoration: 'none',
    fontSize      : 14,
    fontWeight    : 500,
  },
  active: { color: '#fff', borderBottom: '2px solid #fff', paddingBottom: 2 },
}