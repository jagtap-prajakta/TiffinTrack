import { useEffect, useState } from 'react'
import api from '../../services/api'
import AsyncState from '../../components/AsyncState'
import { getErrorMessage } from '../../utils/errors'

export default function MealHistoryPage() {
  const [meals, setMeals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/meal-history/')
      .then(({ data }) => setMeals(data))
      .catch(requestError => setError(getErrorMessage(requestError, 'Could not load your meal history.')))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="content">
      <div className="page-heading"><h1>Meal history</h1><p>Meals your kitchen has marked as delivered or not delivered.</p></div>
      <section className="panel">
        <AsyncState loading={loading} error={error}>
          {meals.length ? <table><thead><tr><th>DATE</th><th>KITCHEN</th><th>PLAN</th><th>MEAL</th><th>MENU</th><th>STATUS</th></tr></thead><tbody>
            {meals.map(meal => <tr key={meal.id}>
              <td>{meal.date}</td><td>{meal.provider_name}</td><td>{meal.plan_name}</td><td>{meal.meal_type}</td><td>{meal.description}</td><td>{meal.status === 'delivered' ? 'Delivered' : 'Not delivered'}</td>
            </tr>)}
          </tbody></table> : !loading && <p>No delivery records are available yet.</p>}
        </AsyncState>
      </section>
    </div>
  )
}
