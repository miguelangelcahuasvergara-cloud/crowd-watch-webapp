import SaveAltIcon from '@mui/icons-material/SaveAlt'
import { Button, Paper } from '@mui/material'
import { exportDashboardToCsv } from '@services/DAAPService'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import { useSnackbar } from 'notistack'
import React from 'react'

interface ExportDataProps {
	route: string
}

const ExportData: React.FC<ExportDataProps> = ({ route }) => {
	const { enqueueSnackbar } = useSnackbar()
	const handleExportCsv = async () => {
		try {
			enqueueSnackbar('Descargando el reporte CSV...', { variant: 'info' })
			const response = await exportDashboardToCsv(route)
			const url = window.URL.createObjectURL(new Blob([response.data]))
			const link = document.createElement('a')
			link.href = url
			link.setAttribute('download', 'dashboard.csv') // Nombre del archivo
			document.body.appendChild(link)
			link.click()
			link.parentNode?.removeChild(link) // Cleanup después de la descarga
			enqueueSnackbar('Reporte CSV descargado', { variant: 'success' })
		} catch (error) {
			enqueueSnackbar('Error descargando el reporte CSV', { variant: 'error' })
			console.error('Error descargando el CSV:', error)
		}
	}

	const handleExportPDF = async () => {
		enqueueSnackbar('Descargando el reporte PDF...', { variant: 'info' })
		const pdf = new jsPDF('p', 'mm', 'a4')
		const components = [
			'weekly-consecutive-patterns',
			'ranking1',
			'ranking2',
			'weekly-projection',
			'mensual-projection'
		]

		let currentY = 10 // Posición inicial en el PDF
		const pageHeight = pdf.internal.pageSize.height // Altura total de la página

		for (const componentId of components) {
			const element = document.getElementById(componentId)
			if (element) {
				const canvas = await html2canvas(element, { scale: 2 }) // Mejor resolución
				const imgData = canvas.toDataURL('image/png')
				const imgWidth = 190 // Ancho ajustado para A4
				const imgHeight = (canvas.height * imgWidth) / canvas.width

				if (currentY + imgHeight > pageHeight) {
					pdf.addPage()
					currentY = 10 // Reiniciar posición en nueva página
				}

				pdf.addImage(imgData, 'PNG', 10, currentY, imgWidth, imgHeight)
				currentY += imgHeight + 10 // Ajustar espaciado
			}
		}

		pdf.save('Reporte.pdf')
		enqueueSnackbar('Reporte PDF descargado', { variant: 'success' })
	}

	return (
		<Paper className="p-4 shadow rounded-xl overflow-hidden p-10">
			<div className="flex gap-4">
				<Button
					variant="contained"
					fullWidth
					startIcon={<SaveAltIcon />}
					onClick={handleExportCsv}
				>
					Descargar Reporte CSV
				</Button>
				<Button
					variant="contained"
					fullWidth
					startIcon={<SaveAltIcon />}
					onClick={handleExportPDF}
				>
					Descargar Reporte PDF
				</Button>
			</div>
		</Paper>
	)
}

export default ExportData
