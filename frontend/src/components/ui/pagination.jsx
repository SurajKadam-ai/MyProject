import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const Pagination = ({
  currentPage = 1,
  totalPages = 0,
  totalItems = 0,
  itemsPerPage = 10,
  onPageChange,
  loading = false,
  showInfo = true,
  className = ""
}) => {
  if (totalPages <= 1) return null

  const startItem = ((currentPage - 1) * itemsPerPage) + 1
  const endItem = Math.min(currentPage * itemsPerPage, totalItems)

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1)
    }
  }

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1)
    }
  }

  const handlePageSelect = (pageString) => {
    const page = parseInt(pageString)
    if (page !== currentPage && page >= 1 && page <= totalPages) {
      onPageChange(page)
    }
  }

  // Generate page options for dropdown
  const pageOptions = Array.from({ length: totalPages }, (_, i) => i + 1)

  return (
    <Card className={`mt-6 ${className}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          {showInfo && (
            <div className="text-sm text-muted-foreground">
              Showing {startItem} to {endItem} of {totalItems} items
            </div>
          )}

          <div className="flex items-center gap-2">
            {/* Previous Button */}
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1 || loading}
              onClick={handlePreviousPage}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>

            {/* Page Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Page</span>
              <Select
                value={currentPage.toString()}
                onValueChange={handlePageSelect}
                disabled={loading}
              >
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {pageOptions.map((page) => (
                    <SelectItem key={page} value={page.toString()}>
                      {page}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="text-sm text-muted-foreground">of {totalPages}</span>
            </div>

            {/* Next Button */}
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === totalPages || loading}
              onClick={handleNextPage}
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default Pagination