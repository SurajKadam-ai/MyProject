import React, { useState } from 'react'
import { DndProvider, useDrag, useDrop } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Settings2,
  Eye,
  EyeOff,
  RotateCcw,
  Check,
  X,
  GripVertical
} from 'lucide-react'

// Draggable Column Item Component
const DraggableColumnItem = ({ column, index, moveColumn, isVisible, onToggle }) => {
  const [{ isDragging }, drag] = useDrag({
    type: 'column',
    item: { index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  })

  const [, drop] = useDrop({
    accept: 'column',
    hover: (draggedItem) => {
      if (draggedItem.index !== index) {
        moveColumn(draggedItem.index, index)
        draggedItem.index = index
      }
    },
  })

  return (
    <div
      ref={(node) => drag(drop(node))}
      className={`flex items-center space-x-3 p-2 rounded-md hover:bg-muted/50 transition-colors cursor-pointer ${
        isDragging ? 'opacity-50' : 'opacity-100'
      }`}
      onClick={() => onToggle(column.id)}
    >
      <div className="cursor-grab hover:cursor-grabbing">
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </div>
      <Checkbox
        id={`column-${column.id}`}
        checked={isVisible}
        onChange={(e) => {
          e.stopPropagation()
          onToggle(column.id)
        }}
      />
      <div className="flex-1 flex items-center justify-between">
        <Label
          htmlFor={`column-${column.id}`}
          className="text-sm font-medium cursor-pointer"
        >
          {column.label}
        </Label>
        <div className="flex items-center space-x-1">
          {isVisible ? (
            <Eye className="h-3 w-3 text-green-500" />
          ) : (
            <EyeOff className="h-3 w-3 text-muted-foreground" />
          )}
          {column.defaultVisible && (
            <Badge variant="outline" className="text-xs px-1 py-0">
              Default
            </Badge>
          )}
        </div>
      </div>
    </div>
  )
}

const ColumnSettingsPanel = ({
  allColumns,
  visibleColumns,
  onVisibilityChange,
  onColumnReorder,
  onReset,
  className = ""
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [orderedColumns, setOrderedColumns] = useState(allColumns)

  // Update local state when allColumns prop changes
  React.useEffect(() => {
    setOrderedColumns(allColumns)
  }, [allColumns])

  const handleToggle = (columnId) => {
    onVisibilityChange(columnId)
  }

  const handleReset = () => {
    onReset()
    setOrderedColumns(allColumns)
    setIsOpen(false)
  }

  const moveColumn = (fromIndex, toIndex) => {
    const updatedColumns = [...orderedColumns]
    const [movedColumn] = updatedColumns.splice(fromIndex, 1)
    updatedColumns.splice(toIndex, 0, movedColumn)
    setOrderedColumns(updatedColumns)

    // Notify parent component of reorder
    if (onColumnReorder) {
      onColumnReorder(updatedColumns)
    }
  }

  const visibleCount = visibleColumns.length
  const totalCount = orderedColumns.length

  if (!isOpen) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
        className={className}
      >
        <Settings2 className="mr-2 h-4 w-4" />
        Columns
        <Badge variant="secondary" className="ml-2 text-xs">
          {visibleCount}/{totalCount}
        </Badge>
      </Button>
    )
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <Card className={`w-80 ${className}`}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">Column Settings</CardTitle>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                title="Reset to defaults"
              >
                <RotateCcw className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>
          <div className="text-xs text-muted-foreground">
            {visibleCount} of {totalCount} columns visible
          </div>
          <div className="text-xs text-muted-foreground mt-1 flex items-center">
            <GripVertical className="h-3 w-3 mr-1" />
            Drag to reorder columns
          </div>
        </CardHeader>

        <CardContent className="space-y-1">
          {orderedColumns.map((column, index) => {
            const isVisible = visibleColumns.includes(column.id)

            return (
              <DraggableColumnItem
                key={column.id}
                column={column}
                index={index}
                moveColumn={moveColumn}
                isVisible={isVisible}
                onToggle={handleToggle}
              />
            )
          })}

          <div className="pt-3 border-t">
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => setIsOpen(false)}
                className="flex-1"
              >
                <Check className="mr-1 h-3 w-3" />
                Done
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </DndProvider>
  )
}

export default ColumnSettingsPanel