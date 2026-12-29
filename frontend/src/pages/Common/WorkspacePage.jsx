import { useLocation } from 'react-router-dom'
import StudentDashboard from '../student/StudentDashboard'
import MealPlansPage from '../student/MealPlansPage'
import MealSkipsPage from '../student/MealSkipsPage'
import BillsPage from '../student/BillsPage'
import MealHistoryPage from '../student/MealHistoryPage'
import ProviderDashboard from '../provider/ProviderDashboard'
import MealsPage from '../provider/MealsPage'
import EnrollmentsPage from '../provider/EnrollmentsPage'
import BillingPage from '../provider/BillingPage'
import DeliveriesPage from '../provider/DeliveriesPage'
import ReportsPage from '../provider/ReportsPage'
import AdminDashboard from '../admin/AdminDashboard'
import UserManagementPage from '../admin/UserManagementPage'
import BillingSummaryPage from '../admin/BillingSummaryPage'
import NotificationsPage from './NotificationsPage'
import ProfilePage from './ProfilePage'

export default function WorkspacePage({ mode }) {
  const { pathname } = useLocation()
  const section = pathname.split('/').pop()

  if (section === 'notifications') return <NotificationsPage />
  if (section === 'profile') return <ProfilePage />

  if (mode === 'provider') {
    if (section === 'meals') return <MealsPage />
    if (section === 'users') return <EnrollmentsPage />
    if (section === 'billing') return <BillingPage />
    if (section === 'deliveries') return <DeliveriesPage />
    if (section === 'reports') return <ReportsPage />
    return <ProviderDashboard />
  }

  if (mode === 'admin') {
    if (section === 'users') return <UserManagementPage />
    if (section === 'billing') return <BillingSummaryPage />
    return <AdminDashboard />
  }

  if (section === 'plans') return <MealPlansPage />
  if (section === 'history') return <MealHistoryPage />
  if (section === 'skips') return <MealSkipsPage />
  if (section === 'bills') return <BillsPage />
  return <StudentDashboard />
}
