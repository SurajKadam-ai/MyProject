import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import {
  ArrowUpDown,
  ChevronDown,
  Eye,
  Edit3,
  Copy,
  Trash2,
  MoreHorizontal,
  MapPin,
  Calendar,
  Users,
  DollarSign,
  Building,
  Clock,
  Target
} from 'lucide-react'

import { Button } from '../ui/button'
import { Checkbox } from '../ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import { Input } from '../ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table'
import { Badge } from '../ui/badge'

const EnhancedJobsTable = ({ jobs = [], loading, pagination, onRefresh }) => {
  const navigate = useNavigate()
  const [sorting, setSorting] = useState([])
  const [columnFilters, setColumnFilters] = useState([])
  const [columnVisibility, setColumnVisibility] = useState({})
  const [rowSelection, setRowSelection] = useState({})
  const [globalFilter, setGlobalFilter] = useState('')

  const formatSalary = (min, max) => {
    if (!min && !max) return 'Not specified'
    if (min && max) return `$${Number(min).toLocaleString()} - $${Number(max).toLocaleString()}`
    if (min) return `From $${Number(min).toLocaleString()}`
    if (max) return `Up to $${Number(max).toLocaleString()}`
    return 'Not specified'
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      'Approved': { variant: 'default', className: 'bg-green-500 hover:bg-green-600' },
      'Draft': { variant: 'secondary', className: 'bg-yellow-500 hover:bg-yellow-600 text-white' },
      'Pending Approval': { variant: 'outline', className: 'bg-orange-500 hover:bg-orange-600 text-white border-orange-500' }
    }
    const config = statusConfig[status] || { variant: 'outline' }
    return (
      <Badge variant={config.variant} className={config.className}>
        {status}
      </Badge>
    )
  }

  const getPriorityBadge = (priority) => {
    const priorityConfig = {
      'High': { variant: 'destructive' },
      'Medium': { variant: 'default', className: 'bg-yellow-500 hover:bg-yellow-600' },
      'Low': { variant: 'secondary' }
    }
    const config = priorityConfig[priority] || { variant: 'outline' }
    return (
      <Badge variant={config.variant} className={config.className}>
        {priority}
      </Badge>
    )
  }

  const columns = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "jobTitle",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="h-auto p-0 font-semibold"
          >
            Job Title
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => {
        const job = row.original
        return (
          <div className="space-y-1">
            <Button
              variant="link"
              className="h-auto p-0 text-left font-medium text-primary"
              onClick={() => navigate(`/jobs/${job.id}`)}
            >
              {job.jobTitle}
            </Button>
            <div className="flex items-center text-sm text-muted-foreground">
              <Building className="mr-1 h-3 w-3" />
              {job.department}
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: "requisitionStatus",
      header: "Status",
      cell: ({ row }) => getStatusBadge(row.getValue("requisitionStatus")),
    },
    {
      accessorKey: "priority",
      header: "Priority",
      cell: ({ row }) => getPriorityBadge(row.getValue("priority")),
    },
    {
      accessorKey: "location",
      header: "Location",
      cell: ({ row }) => (
        <div className="flex items-center text-sm">
          <MapPin className="mr-2 h-3 w-3 text-muted-foreground" />
          {row.getValue("location")}
        </div>
      ),
    },
    {
      accessorKey: "numberOfPositions",
      header: "Positions",
      cell: ({ row }) => (
        <div className="flex items-center text-sm">
          <Users className="mr-2 h-3 w-3 text-muted-foreground" />
          {row.getValue("numberOfPositions")}
        </div>
      ),
    },
    {
      accessorKey: "experienceRequired",
      header: "Experience",
      cell: ({ row }) => (
        <div className="flex items-center text-sm">
          <Clock className="mr-2 h-3 w-3 text-muted-foreground" />
          {row.getValue("experienceRequired")} years
        </div>
      ),
    },
    {
      id: "salary",
      header: "Salary Range",
      cell: ({ row }) => {
        const job = row.original
        return (
          <div className="flex items-center text-sm">
            <DollarSign className="mr-2 h-3 w-3 text-muted-foreground" />
            {formatSalary(job.salaryMin, job.salaryMax)}
          </div>
        )
      },
    },
    {
      accessorKey: "requisitionDate",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="h-auto p-0 font-semibold"
          >
            Created Date
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => (
        <div className="flex items-center text-sm">
          <Calendar className="mr-2 h-3 w-3 text-muted-foreground" />
          {row.getValue("requisitionDate") ?
            new Date(row.getValue("requisitionDate")).toLocaleDateString() : 'N/A'}
        </div>
      ),
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const job = row.original

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => navigator.clipboard.writeText(job.id)}
              >
                Copy job ID
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Button variant="ghost" size="sm" onClick={() => navigate(`/jobs/${job.id}`)}>
                  <Eye className="mr-2 h-4 w-4" />
                  View details
                </Button>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Button variant="ghost" size="sm" onClick={() => navigate(`/jobs/${job.id}/edit`)}>
                  <Edit3 className="mr-2 h-4 w-4" />
                  Edit job
                </Button>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Button variant="ghost" size="sm" onClick={() => console.log('Duplicate', job.id)}>
                  <Copy className="mr-2 h-4 w-4" />
                  Duplicate
                </Button>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Button variant="ghost" size="sm" onClick={() => navigate(`/jobs/${job.id}/pipeline`)}>
                  <Target className="mr-2 h-4 w-4" />
                  View pipeline
                </Button>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Button variant="ghost" size="sm" className="text-red-600">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </Button>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  const table = useReactTable({
    data: jobs,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: "includesString",
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      globalFilter,
    },
  })

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="flex items-center py-4">
        <Input
          placeholder="Search jobs..."
          value={globalFilter ?? ""}
          onChange={(event) => setGlobalFilter(String(event.target.value))}
          className="max-w-sm"
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="ml-auto">
              Columns <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => {
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                )
              })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No jobs found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <div className="flex-1 text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {table.getFilteredRowModel().rows.length} row(s) selected.
        </div>
        <div className="space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}

export default EnhancedJobsTable