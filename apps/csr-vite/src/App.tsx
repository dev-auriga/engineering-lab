import {ItemsPage} from '../../../packages/feature-items/src'


function App() {
  return (
    <>
    <div>CSR Vite App</div>
    <ItemsPage apiBaseUrl="http://localhost:4000" count={2000} />
    </>
  )
}

export default App