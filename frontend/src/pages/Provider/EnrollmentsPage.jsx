import { useEffect, useState } from 'react'
import api from '../../services/api'
import AsyncState from '../../components/AsyncState'

export default function EnrollmentsPage() {
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/enrollments/')
      .then(({ data }) => setEnrollments(data))
      .catch(() => setError('Could not load student enrollments.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="content">
      <div className="page-heading"><h1>Student enrollments</h1><p>Students who selected one of your meal plans.</p></div>
      <section className="panel">
        <AsyncState loading={loading} error={error}>
          {enrollments.length ? <table><thead><tr><th>STUDENT</th><th>EMAIL</th><th>PLAN</th><th>START DATE</th><th>END DATE</th><th>STATUS</th></tr></thead><tbody>
            {enrollments.map(item => <tr key={item.id}><td>{item.student_name}</td><td>{item.student_email}</td><td>{item.plan_name}</td><td>{item.start_date}</td><td>{item.end_date || '—'}</td><td>{item.status}</td></tr>)}
          </tbody></table> : <p>No students have enrolled yet.</p>}
        </AsyncState>
      </section>
    </div>
  )
}
