"use client"

import {useEffect, useState} from "react"
import {Button} from "../ui/button"
import {toast} from "sonner"
import 'react-circular-progressbar/dist/styles.css'
import {thresholdsDB} from "@/lib/db"
import {v4 as uuidv4} from 'uuid'
import {Trash2} from 'lucide-react'
import {EditingField, ThresholdHistory, ZoneType} from "@/lib/types"
import {ThresholdCard} from "./ThresholdCard"
import {ThresholdDialog} from "./ThresholdDialog"
import {ZoneTypeTabs} from "./ZoneTypeTabs"
import {ZoneDisplay} from "./ZoneDisplay"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useThresholds } from "@/hooks/useThresholds"
import { formatDate } from "@/lib/utils"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { ErrorDisplay } from "@/components/ui/error-display"
import { Plus, Edit } from "lucide-react"
import { ThresholdFormDialog } from "./ThresholdFormDialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Threshold } from "@/lib/types"

interface SportZones {
  [key: string]: {
    pace?: Record<string, string>
    power?: Record<string, string>
    hr?: Record<string, string>
  }
}

export function ThresholdsView() {
  const { thresholds, loading, error, deleteThreshold } = useThresholds()
  const [formDialogOpen, setFormDialogOpen] = useState(false)
  const [editingThreshold, setEditingThreshold] = useState<Threshold | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [thresholdToDelete, setThresholdToDelete] = useState<string | null>(null)

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorDisplay error={error} />

  // thresholds is now an array, no need to check for history
  const thresholdHistory = thresholds || []

  const handleEdit = (threshold: Threshold) => {
    setEditingThreshold(threshold)
    setFormDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    setThresholdToDelete(id)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (thresholdToDelete) {
      await deleteThreshold(thresholdToDelete)
      setDeleteDialogOpen(false)
      setThresholdToDelete(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Training Thresholds</h1>
        <Button onClick={() => {
          setEditingThreshold(null)
          setFormDialogOpen(true)
        }}>
          <Plus className="mr-2 h-4 w-4" /> Add Threshold
        </Button>
      </div>

      {thresholdHistory.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-zinc-500">No threshold history found. Add your first threshold test.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {thresholdHistory.map((threshold) => (
            <Card key={threshold.id}>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle className="flex justify-between items-start">
                    {threshold.sport && typeof threshold.sport === 'string' 
                      ? `${threshold.sport.charAt(0).toUpperCase()}${threshold.sport.slice(1)} Threshold`
                      : 'Threshold'}
                  </CardTitle>
                  <div className="flex space-x-1">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(threshold)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(threshold.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-2xl font-bold">{threshold.value}</p>
                    <p className="text-sm text-zinc-500">
                      {threshold.date ? formatDate(new Date(threshold.date)) : 'No date'}
                    </p>
                  </div>
                  {threshold.notes && (
                    <p className="text-sm text-zinc-400 max-w-[60%]">{threshold.notes}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ThresholdFormDialog
        mode={editingThreshold ? 'edit' : 'create'}
        threshold={editingThreshold}
        open={formDialogOpen}
        onOpenChange={setFormDialogOpen}
        onSave={() => {}}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Threshold</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this threshold? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
} 