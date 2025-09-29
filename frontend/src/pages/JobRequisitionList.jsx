// This component has been replaced with JobRequisitionListRobust to prevent blank screen issues
// Redirecting to the robust implementation

import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const JobRequisitionList = () => {
  const navigate = useNavigate()

  useEffect(() => {
    console.warn('JobRequisitionList: Redirecting to robust implementation')
    // This component is deprecated - use JobRequisitionListRobust instead
    navigate('/job-requisitions', { replace: true })
  }, [navigate])

  return (
    <div style={{
      padding: '20px',
      textAlign: 'center',
      backgroundColor: '#fff3cd',
      border: '1px solid #ffeaa7',
      borderRadius: '5px',
      margin: '20px'
    }}>
      <h2>⚠️ Component Deprecated</h2>
      <p>This component has been replaced with a more robust implementation.</p>
      <p>Redirecting to the updated version...</p>
    </div>
  )
}

export default JobRequisitionList