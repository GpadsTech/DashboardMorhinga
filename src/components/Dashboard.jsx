import Gauge from './Gauge.jsx'
import styles from './Dashboard.module.css'
import { useEffect, useState, useRef } from 'react'
import { db } from '../firebase.js'
import { collection, onSnapshot } from 'firebase/firestore'
import { Link } from 'react-router-dom'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts'

function SensorLineChart({ titulo, valor, unidade, cor, dominio = [0, 100], formatarY }) {
  const [historico, setHistorico] = useState([])
  const contadorRef = useRef(0)

  useEffect(() => {
    if (valor === null || valor === undefined) return

    setHistorico(prev => {
      contadorRef.current += 1
      const novoRegistro = {
        id: contadorRef.current,
        valor: Number(valor),
        label: new Date().toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        })
      }
      const atualizado = [...prev, novoRegistro]
      return atualizado.length > 20 ? atualizado.slice(-20) : atualizado
    })
  }, [valor])

  return (
    <div style={{ width: '100%' }}>
      <p style={{
        fontWeight: 600,
        fontSize: '0.95rem',
        color: '#555',
        marginBottom: '0.25rem',
        textAlign: 'center'
      }}>
        {titulo}
      </p>
      <p style={{
        fontSize: '1.4rem',
        fontWeight: 700,
        color: cor,
        textAlign: 'center',
        marginBottom: '0.75rem'
      }}>
        {valor?.toLocaleString('pt-BR') ?? '—'}{' '}
        <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{unidade}</span>
      </p>
      <ResponsiveContainer width="100%" height={160}>
        <LineChart data={historico} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 10, fill: '#999' }}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 10, fill: '#999' }}
            tickFormatter={formatarY ?? (v => v)}
            domain={dominio}
          />
          <Tooltip
            formatter={(v) => [`${v.toLocaleString('pt-BR')} ${unidade}`, titulo]}
            labelStyle={{ fontSize: 11 }}
            contentStyle={{ fontSize: 12 }}
          />
          <Line
            type="monotone"
            dataKey="valor"
            stroke={cor}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

function Dashboard({ onFechar }) {
  const [sensor_dados, setSensor_Dados] = useState(null)
  const [ph_dados, setPh_Dados] = useState(null)

  useEffect(() => {
    const unsubscribeSensor = onSnapshot(collection(db, 'sensor_dados'), (snapshot) => {
      const ultimo = snapshot.docs[snapshot.docs.length - 1]
      setSensor_Dados(ultimo.data())
    })

    const unsubscribePh = onSnapshot(collection(db, 'ph_dados'), (snapshot) => {
      const ultimo = snapshot.docs[snapshot.docs.length - 1]
      setPh_Dados(ultimo.data())
    })

    return () => {
      unsubscribeSensor()
      unsubscribePh()
    }
  }, [])

  const valorLuz  = sensor_dados ? (sensor_dados.Luz  ?? sensor_dados['Luz(%)']  ?? 0) : 0
  const valorVolt = sensor_dados ? (sensor_dados.Volt ?? sensor_dados['volt(%)'] ?? 0) : 0

  return (
    <div className={styles.dashboard}>
      <h2 className={styles.titulo}>Estação de Jatuaba-PE</h2>
      <div style={{ position: 'absolute', top: '1rem', right: '1rem', display: 'flex', gap: '0.5rem' }}>
        <Link to="/historico" style={{
          padding: '0.5rem 1.2rem',
          border: '3px solid #333',
          borderRadius: '9px',
          textDecoration: 'none',
          color: '#333',
          fontWeight: '700',
          fontSize: '0.9rem'
        }}>
          Histórico
        </Link>
        <button onClick={onFechar} style={{
          background: 'none',
          border: '3px solid #333',
          borderRadius: '8px',
          fontSize: '1rem',
          cursor: 'pointer',
          color: '#333',
          padding: '0.5rem 0.8rem',
          fontWeight: '600'
        }}>
          ✕
        </button>
      </div>

      <div className={styles.grid}>
        <div className={styles.card}>
          <Gauge titulo="Temperatura" valor={sensor_dados ? (sensor_dados.Temperatura ?? sensor_dados['Temperatura(ºC)'] ?? 0) : 0} min={0} max={50} cor="#FF6B35" unidade="°C" />
        </div>
        <div className={styles.card}>
          <Gauge titulo="Umidade" valor={sensor_dados ? (sensor_dados.Umidade ?? sensor_dados['Umidade(%)'] ?? 0) : 0} min={0} max={100} cor="#4A90D9" unidade="%" />
        </div>
        {/*
        <div className={styles.card}>
          <Gauge titulo="ph" valor={ph_dados ? (ph_dados.ph ?? ph_dados['ph(%)'] ?? 0) : 0} min={0} max={14} cor="#7ecec4" unidade="pH" />
        </div>
      */}
        <div className={styles.card}>
          <Gauge titulo="Índice de Qualidade do Ar" valor={sensor_dados ? (sensor_dados.Ar ?? sensor_dados['Ar(%)'] ?? 0) : 0} min={0} max={100} cor="#9b6cbb" unidade="AQI" />
        </div>
        <div className={styles.card}>
          <Gauge titulo="Nível de chuva" valor={sensor_dados ? (sensor_dados.Chuva ?? sensor_dados['Chuva(%)'] ?? 0) : 0} min={0} max={150} cor="#557db4" unidade="mm" />
        </div>
        <div className={styles.card}>
          <Gauge titulo="CO2" valor={sensor_dados ? (sensor_dados.Gas ?? sensor_dados['Gás(%)'] ?? 0) : 0} min={0} max={10000} cor="#a1c298" unidade="ppm" />
        </div>
        {/*
        <div className={styles.card}>
          <Gauge titulo="Luminosidade" valor={sensor_dados ? (sensor_dados.Gas ?? sensor_dados['Gás(%)'] ?? 0) : 0} min={0} max={1000} cor="#F4A261" unidade="lx" />
        </div>
        */}
        <div className={styles.card}>
          <Gauge titulo="Pressão" valor={sensor_dados ? (sensor_dados.Pressao ?? sensor_dados['Pressao(%)'] ?? 0) : 0} min={300} max={1100} cor="#264653" unidade="hPa" />
        </div>
        <div className={styles.card}>
          <Gauge titulo="Rpm" valor={sensor_dados ? (sensor_dados.Rpm ?? sensor_dados['Rpm(%)'] ?? 0) : 0} min={0} max={10000} cor="#8D99AE" unidade="RPM" />
        </div>
        <div className={styles.card}>
          <Gauge titulo="Velocidade do Vento" valor={sensor_dados ? (sensor_dados.Vento ?? sensor_dados['Vento(%)'] ?? 0) : 0} min={0} max={75} cor="#2B6F6F" unidade="m/s" />
        </div>
        {/*
        <div className={styles.card}>
          <Gauge titulo="Tensão Elétrica" valor={sensor_dados ? (sensor_dados.Volt ?? sensor_dados['Volt(%)'] ?? 0) : 0} min={0} max={5} cor="#E9C46A" unidade="V" />
        </div>
        */}

        {/* Tensão Elétrica — gráfico de linha */}
        
        <div className={styles.card}>
          <SensorLineChart
            titulo="Tensão Elétrica"
            valor={valorVolt}
            unidade="V"
            cor="#a259f7"
            dominio={[0, 5]}
            formatarY={v => `${v}V`}
          />
        </div>
      
        {/* Luminosidade — gráfico de linha */}
        
        <div className={styles.card}>
          <SensorLineChart
            titulo="Luminosidade"
            valor={valorLuz}
            unidade="lx"
            cor="#f5a623"
            dominio={[0, 100000]}
            formatarY={v => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}
          />
        </div>
        
      </div>
    </div>
  )
}

export default Dashboard