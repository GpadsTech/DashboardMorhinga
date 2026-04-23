import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import { useEffect } from 'react'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

function CorrigirMapa() {
  const map = useMap()

  useEffect(() => {
    setTimeout(() => {
      map.invalidateSize()
    }, 100)

    map.on('zoomend', () => {
      map.invalidateSize()
    })
  }, [map])

  return null
}

function Mapa({ onEstacaoClick }) {
  const centroInicial = [-7.9771, -36.4946]

  return (
    <MapContainer
      center={centroInicial}
      zoom={13}
      style={{ height: '100%', width: '100%' }}
    >
      {/* ✅ AGORA SIM está dentro do mapa */}
      <CorrigirMapa />

    <TileLayer
    url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
    detectRetina={true}
    />
      <Marker
        position={centroInicial}
        eventHandlers={{
          click: () => {
            onEstacaoClick("Jatuaba-PE")
          }
        }}
      >
        <Popup>Estação de Jatuaba-PE</Popup>
      </Marker>

    </MapContainer>
  )
}

export default Mapa