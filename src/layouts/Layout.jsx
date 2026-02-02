import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import styles from './Layout.module.css'

export default function Layout() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className={styles.wrapper}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>Marketplace Dashboard</div>
        <nav className={styles.nav}>
          <NavLink to="/" end className={({ isActive }) => (isActive ? styles.active : '')}>
            Dashboard
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => (isActive ? styles.active : '')}>
            Products
          </NavLink>
          <NavLink to="/products/my" className={({ isActive }) => (isActive ? styles.active : '')}>
            My products
          </NavLink>
          <NavLink to="/vehicles" className={({ isActive }) => (isActive ? styles.active : '')}>
            Vehicles
          </NavLink>
          <NavLink to="/vehicles/my" className={({ isActive }) => (isActive ? styles.active : '')}>
            My vehicles
          </NavLink>
          <NavLink to="/orders" className={({ isActive }) => (isActive ? styles.active : '')}>
            Orders
          </NavLink>
          {isAdmin && (
            <>
              <div className={styles.navDivider}>Admin</div>
              <NavLink to="/admin" className={({ isActive }) => (isActive ? styles.active : '')}>
                Admin home
              </NavLink>
              <NavLink to="/admin/products" className={({ isActive }) => (isActive ? styles.active : '')}>
                Pending products
              </NavLink>
              <NavLink to="/admin/vehicles" className={({ isActive }) => (isActive ? styles.active : '')}>
                Pending vehicles
              </NavLink>
              <NavLink to="/admin/payments" className={({ isActive }) => (isActive ? styles.active : '')}>
                Pending payments
              </NavLink>
            </>
          )}
        </nav>
        <div className={styles.footer}>
          <NavLink to="/profile">{user?.username}</NavLink>
          <button type="button" onClick={handleLogout} className={styles.logoutBtn}>
            Log out
          </button>
        </div>
      </aside>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
