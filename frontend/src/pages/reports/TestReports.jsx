import React from 'react'

const TestReports = () => {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-green-600">Reports Test Page</h1>
      <p className="text-lg mt-4">
        If you can see this, the routing is working correctly.
      </p>
      <div className="mt-8 p-4 bg-blue-100 dark:bg-blue-900 rounded">
        <h2 className="text-xl font-semibold">Debug Info:</h2>
        <ul className="mt-2">
          <li>Route: /reports</li>
          <li>Component: TestReports</li>
          <li>Time: {new Date().toLocaleTimeString()}</li>
        </ul>
      </div>
    </div>
  )
}

export default TestReports