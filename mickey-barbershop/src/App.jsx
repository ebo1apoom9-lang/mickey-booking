import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import './styles.css'
import './staff-redesign.css'
import './frontend-refresh.css'
import './customer-premium.css'
import ProductsPage from './ProductsPage'
import StockPage from './StockPage'
import CustomerShopPage from './CustomerShopPage'
import StaffPageSkeleton from './StaffPageSkeleton'
import AnimatedNumber from './AnimatedNumber'
import './motion.css'
import './fade-design-system.css'
import './customer-owner-parity.css'
const money = (value) =>
  new Intl.NumberFormat('th-TH').format(Number(value) || 0) + ' บาท'

const bangkokDate = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)

  const get = (type) => parts.find((part) => part.type === type)?.value
  return `${get('year')}-${get('month')}-${get('day')}`
}

const formatDateTime = (value, language = 'th') => {
  if (!value) return '-'

  return new Date(value).toLocaleString(
    language === 'th' ? 'th-TH' : 'en-GB',
    {
      timeZone: 'Asia/Bangkok',
      dateStyle: 'medium',
      timeStyle: 'short',
    }
  )
}

const statusLabel = (status, language = 'th') => {
  const labels = {
    Confirmed: ['ยืนยันแล้ว', 'Confirmed'],
    'Checked In': ['เช็กอินแล้ว', 'Checked In'],
    'In Progress': ['กำลังให้บริการ', 'In Progress'],
    Completed: ['เสร็จสิ้น', 'Completed'],
    Cancelled: ['ยกเลิกแล้ว', 'Cancelled'],
    'No Show': ['ไม่มาตามนัด', 'No Show'],
  }

  return labels[status]
    ? labels[status][language === 'en' ? 1 : 0]
    : status || '-'
}
function App() {
  const [user, setUser] = useState(null)
  const [customer, setCustomer] = useState(null)
  const [staffProfile, setStaffProfile] = useState(null)
  const [authInitialized, setAuthInitialized] = useState(false)
  const [profileLoading, setProfileLoading] = useState(true)

 const [route, setRoute] = useState(window.location.pathname || '/login')
const [showBrandSplash, setShowBrandSplash] = useState(() => sessionStorage.getItem('mickey-splash-seen') !== '1')

useEffect(() => {
  if (!showBrandSplash) return
  const timer = window.setTimeout(() => {
    setShowBrandSplash(false)
    sessionStorage.setItem('mickey-splash-seen', '1')
  }, 950)
  return () => window.clearTimeout(timer)
}, [showBrandSplash])

const [activeStaffPage, setActiveStaffPage] = useState('schedule')
const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
const [mobileCustomerNavOpen, setMobileCustomerNavOpen] = useState(false)
const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

const [language, setLanguage] = useState(() => {
  return localStorage.getItem('mickey-language') || 'th'
})

useEffect(() => {
  localStorage.setItem('mickey-language', language)
}, [language])

  const tr = (thai, english) => {
  return language === 'th' ? thai : english
}
  const [mode, setMode] = useState('login')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [, setClockTick] = useState(0)

  // Re-render schedule availability as time passes, without requiring a page refresh.
  useEffect(() => {
    const timer = window.setInterval(() => setClockTick((tick) => tick + 1), 15000)
    return () => window.clearInterval(timer)
  }, [])

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
const [confirmPassword, setConfirmPassword] = useState('')
const [recoveryReady, setRecoveryReady] = useState(false)

  const [services, setServices] = useState([])
  const [barbers, setBarbers] = useState([])
  const [bookings, setBookings] = useState([])
  const [ownerBookings, setOwnerBookings] = useState([])
const [ownerCustomers, setOwnerCustomers] = useState([])
const [staffTimeBlocks, setStaffTimeBlocks] = useState([])
const [weeklyDaysOff, setWeeklyDaysOff] = useState([])
const [shopClosedDays, setShopClosedDays] = useState([])
const [selectedDayOffBarberId, setSelectedDayOffBarberId] = useState('')
const [customerSearch, setCustomerSearch] = useState('')
const [selectedCustomer, setSelectedCustomer] = useState(null)

  const [editingCustomerId, setEditingCustomerId] = useState('')
  const [customerEditName, setCustomerEditName] = useState('')
  const [customerEditPhone, setCustomerEditPhone] = useState('')
  const [customerEditNotes, setCustomerEditNotes] = useState('')
  const [customerEditSaving, setCustomerEditSaving] = useState(false)
const [accountEditing, setAccountEditing] = useState(false)
const [accountEditName, setAccountEditName] = useState('')
const [accountEditPhone, setAccountEditPhone] = useState('')
const [accountSaving, setAccountSaving] = useState(false)
const [barberAccountName, setBarberAccountName] = useState('')
const [barberAccountPhone, setBarberAccountPhone] = useState('')
const [barberAccountSaving, setBarberAccountSaving] = useState(false)
const [avatarUploading, setAvatarUploading] = useState(false)
const [avatarFileInputKey, setAvatarFileInputKey] = useState(0)

  const [selectedService, setSelectedService] = useState('')
  const [selectedBarber, setSelectedBarber] = useState('')
  const [selectedDate, setSelectedDate] = useState(bangkokDate())
  const [scheduleDate, setScheduleDate] = useState(bangkokDate())
  const [selectedTime, setSelectedTime] = useState('')
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [dismissedBookingDurationNotice, setDismissedBookingDurationNotice] = useState(false)
  const [selectedStaffBooking, setSelectedStaffBooking] = useState(null)
  const [selectedScheduleAction, setSelectedScheduleAction] = useState(null)
  const [showOwnerAddBooking, setShowOwnerAddBooking] = useState(false)
  const [ownerWalkInName, setOwnerWalkInName] = useState('')
  const [ownerWalkInPhone, setOwnerWalkInPhone] = useState('')
  const [ownerWalkInEmail, setOwnerWalkInEmail] = useState('')
  const [ownerWalkInService, setOwnerWalkInService] = useState('')
  const [showWalkInServiceOptions, setShowWalkInServiceOptions] = useState(false)
  const [ownerWalkInBarber, setOwnerWalkInBarber] = useState('')
  const [ownerWalkInTime, setOwnerWalkInTime] = useState('')
  const [ownerWalkInSaving, setOwnerWalkInSaving] = useState(false)
  const [bookingResult, setBookingResult] = useState(null)
  const [publicAvailability, setPublicAvailability] = useState([])
  const [availabilityLoading, setAvailabilityLoading] = useState(false)
  const [availabilityError, setAvailabilityError] = useState('')

 const isOwner = staffProfile?.role === 'owner'
const isBarber = ['barber', 'baber'].includes(staffProfile?.role)
const isStaffDashboard = isOwner || isBarber

  const navigate = useCallback((path, replace = false) => {
    if (window.location.pathname !== path) {
      if (replace) {
        window.history.replaceState({}, '', path)
      } else {
        window.history.pushState({}, '', path)
      }
    }
    setRoute(path)
  }, [])

  // Keep the route in sync with browser Back / Forward.
  useEffect(() => {
    const handlePopState = () => setRoute(window.location.pathname || '/login')
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  // Initialize Supabase authentication.
  useEffect(() => {
    let mounted = true

    const initialize = async () => {
      const { data, error } = await supabase.auth.getSession()
      if (!mounted) return
      if (error) setMessage(error.message)
      setUser(data?.session?.user ?? null)
      setAuthInitialized(true)
    }

    initialize()

    const {
  data: { subscription },
} = supabase.auth.onAuthStateChange((event, session) => {
  setUser(session?.user ?? null)

  if (event === 'PASSWORD_RECOVERY') {
    setRecoveryReady(true)
    navigate('/reset-password', true)
  }

  setAuthInitialized(true)
})

return () => {
  mounted = false
  subscription.unsubscribe()
}
}, [])

  // Load the signed-in user's staff profile first, then customer profile if needed.
  useEffect(() => {
    let active = true

    const loadProfile = async () => {
      if (!authInitialized) return

      if (!user) {
        setCustomer(null)
        setStaffProfile(null)
        setProfileLoading(false)
        return
      }

      setProfileLoading(true)
      setCustomer(null)
      setStaffProfile(null)

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, full_name, phone, role, is_active, avatar_url')
        .eq('id', user.id)
        .maybeSingle()

      if (!active) return

      if (profileError) {
        setMessage('ตรวจสอบตำแหน่งบัญชีไม่สำเร็จ: ' + profileError.message)
        setProfileLoading(false)
        return
      }

      setStaffProfile(profile)

      // An inactive account must not enter any role workspace.
      if (profile?.is_active === false) {
        setMessage(tr('บัญชีนี้ถูกระงับการใช้งาน กรุณาติดต่อเจ้าของร้าน', 'This account is inactive. Please contact the shop owner.'))
        setProfileLoading(false)
        await supabase.auth.signOut()
        return
      }

     // Owner and barber accounts do not need a customer record.
if (profile?.role === 'owner' || ['barber', 'baber'].includes(profile?.role)) {
  setProfileLoading(false)
  return
}

      const { data: customerData, error: customerError } = await supabase
        .from('customers')
        .select('id, full_name, phone, email')
        .eq('auth_user_id', user.id)
        .maybeSingle()

      if (!active) return

      if (customerError) {
        setMessage('ตรวจสอบข้อมูลสมาชิกไม่สำเร็จ: ' + customerError.message)
        setCustomer(null)
      } else {
        setCustomer(customerData)

        if (!customerData) {
          setFullName(
            user.user_metadata?.full_name ||
              user.user_metadata?.name ||
              ''
          )
          setPhone(user.user_metadata?.phone || '')
        }
      }

      setProfileLoading(false)
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [user, authInitialized])

// Route users according to their authenticated role.
useEffect(() => {
  if (!authInitialized || profileLoading) return

  // Keep the password recovery page open.
  if (recoveryReady && route === '/reset-password') {
    return
  }

  if (!user) {
    if (route !== '/login') navigate('/login', true)
    return
  }

  if (isOwner) {
    if (route !== '/owner') navigate('/owner', true)
    return
  }

  if (isBarber) {
    if (route !== '/barber') navigate('/barber', true)
    return
  }

  if (!['/booking', '/products', '/cart', '/account'].includes(route)) {
    navigate('/booking', true)
  }
}, [
  authInitialized,
  profileLoading,
  user,
  isOwner,
  isBarber,
  route,
  navigate,
  recoveryReady,
])

// Load services and active barbers.
const loadBookingData = useCallback(async () => {
  const [serviceResult, barberResult] = await Promise.all([
    supabase
      .from('services')
      .select('id, name, price_thb, duration_minutes')
      .eq('is_active', true)
      .order('name'),

    supabase
      .from('active_barbers')
      .select('id, full_name, avatar_url')
      .order('full_name'),
  ])

if (serviceResult.error) {
  setMessage(tr('โหลดบริการไม่สำเร็จ: ', 'Failed to load services: ') + serviceResult.error.message)
} else {
  setServices(serviceResult.data || [])
}

if (barberResult.error) {
  setMessage(tr('โหลดรายชื่อช่างไม่สำเร็จ: ', 'Failed to load barbers: ') + barberResult.error.message)
} else {
  setBarbers(barberResult.data || [])
}
}, [language])

// Customer-safe availability: the RPC returns only barber IDs and occupied time ranges.
const loadPublicAvailability = useCallback(async () => {
  if (!user || !selectedDate) return
  setAvailabilityLoading(true)
  setAvailabilityError('')
  const [{ data, error }, shopDaysResult] = await Promise.all([
    supabase.rpc('get_public_booking_availability', { p_date: selectedDate }),
    supabase.from('shop_weekly_closed_days').select('weekday'),
  ])
  if (!shopDaysResult.error) setShopClosedDays((shopDaysResult.data || []).map(item => Number(item.weekday)))
  if (error) {
    setAvailabilityError(tr('โหลดตารางคิวไม่สำเร็จ: ', 'Could not load the schedule: ') + error.message)
    setPublicAvailability([])
  } else {
    setPublicAvailability(data || [])
  }
  setAvailabilityLoading(false)
}, [user, selectedDate, language])

useEffect(() => {
  if (user && customer && route === '/booking') loadPublicAvailability()
}, [user, customer, route, selectedDate, loadPublicAvailability])

// Load customer bookings.
const loadBookings = useCallback(async () => {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      id,
      created_at,
      service_name_snapshot,
      price_thb_snapshot,
      duration_minutes_snapshot,
      starts_at,
      ends_at,
      status,
      barber:profiles!bookings_barber_id_fkey(full_name)
    `)
    .order('starts_at', { ascending: false })
    .limit(50)

  if (error) {
    setMessage('โหลดประวัติการจองไม่สำเร็จ: ' + error.message)
    return
  }

  setBookings(data || [])
}, [])
    const loadOwnerBookings = useCallback(async () => {
  const { data, error } = await supabase
      .from('bookings')
            .select(`
        id,
        service_name_snapshot,
        price_thb_snapshot,
        duration_minutes_snapshot,
        starts_at,
        ends_at,
        status,
        payment_status,
        source,
        barber_id,
        customer:customers!bookings_customer_id_fkey(id, full_name, phone, notes),
        barber:profiles!bookings_barber_id_fkey(full_name)
      `)
      .order('starts_at', { ascending: false })
      .limit(1000)

    if (error) {
      setMessage('โหลดรายการจองของร้านไม่สำเร็จ: ' + error.message)
      return
    }

    setOwnerBookings(data || [])
  }, [])
  // Load customer list for owner management.
const loadOwnerCustomers = useCallback(async () => {
  const { data, error } = await supabase
    .from('customers')
    .select(`
      id,
      full_name,
      phone,
      email,
      notes,
      favorite_barber_id,
      auth_user_id,
      created_at
    `)
    .order('created_at', { ascending: false })
    .limit(500)

  if (error) {
    setMessage('โหลดรายชื่อลูกค้าไม่สำเร็จ: ' + error.message)
    return
  }

  const linkedUserIds = (data || []).map(item => item.auth_user_id).filter(Boolean)
  let roleByUserId = {}
  if (linkedUserIds.length) {
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, role')
      .in('id', linkedUserIds)
    if (profilesError) {
      setMessage('โหลด Role ลูกค้าไม่สำเร็จ: ' + profilesError.message)
    } else {
      roleByUserId = Object.fromEntries((profiles || []).map(profile => [profile.id, profile.role]))
    }
  }

  setOwnerCustomers((data || []).map(item => ({
    ...item,
    role: item.auth_user_id ? (roleByUserId[item.auth_user_id] || 'customer') : 'customer',
  })))
}, [])

const loadStaffAvailability = useCallback(async () => {
  const [blocksResult, daysOffResult, shopDaysResult] = await Promise.all([
    supabase
      .from('barber_time_blocks')
      .select('id, barber_id, starts_at, ends_at')
      .order('starts_at'),
    supabase
      .from('barber_weekly_days_off')
      .select('id, barber_id, weekday')
      .order('weekday'),
    supabase
      .from('shop_weekly_closed_days')
      .select('weekday')
      .order('weekday'),
  ])

  if (blocksResult.error) {
    setMessage(tr('โหลดช่วงเวลาที่ Block ไม่สำเร็จ: ', 'Could not load blocked times: ') + blocksResult.error.message)
  } else {
    setStaffTimeBlocks(blocksResult.data || [])
  }

  if (daysOffResult.error) {
    setMessage(tr('โหลดวันหยุดช่างไม่สำเร็จ: ', 'Could not load barber days off: ') + daysOffResult.error.message)
  } else {
    setWeeklyDaysOff(daysOffResult.data || [])
  }
  if (shopDaysResult.error) {
    setMessage(tr('โหลดวันปิดร้านไม่สำเร็จ: ', 'Could not load shop closed days: ') + shopDaysResult.error.message)
  } else {
    setShopClosedDays((shopDaysResult.data || []).map(item => Number(item.weekday)))
  }
}, [])

  useEffect(() => {
    if (!authInitialized || profileLoading || !user) {
      setServices([])
      setBarbers([])
      setBookings([])
      setOwnerBookings([])
      setOwnerCustomers([])
      return
    }

    if (isStaffDashboard) {
  loadBookingData()
  loadOwnerBookings()
  loadOwnerCustomers()
  loadStaffAvailability()
} else if (customer) {
  loadBookingData()
  loadBookings()
}
  }, [
    authInitialized,
    profileLoading,
    user,
    customer,
    isStaffDashboard,
    loadBookingData,
    loadBookings,
    loadOwnerBookings,
    loadOwnerCustomers,
    loadStaffAvailability,
  ])

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setMessage('')

        try {
      if (mode === 'register') {
        const normalizedPhone = phone.replace(/[^0-9]/g, '')

        if (!fullName.trim()) {
          throw new Error(tr('กรุณากรอกชื่อ-นามสกุล', 'Please enter your full name.'))
        }
        if (normalizedPhone.length < 9 || normalizedPhone.length > 15) {
          throw new Error(   tr('กรุณากรอกเบอร์โทรศัพท์ 9–15 หลัก', 'Please enter a phone number with 9–15 digits.') )
        }
        if (password.length < 6) {
          throw new Error(   tr('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร', 'Password must be at least 6 characters.') )
        }

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              phone: normalizedPhone,
            },
          },
        })

        if (error) throw error

      setMessage(
  data.session
    ? tr('สมัครสมาชิกสำเร็จ', 'Registration successful')
    : tr(
        'สมัครสมาชิกสำเร็จ กรุณาตรวจสอบอีเมลเพื่อยืนยันบัญชี',
        'Registration successful. Please check your email to confirm your account.'
      )
)
} else {
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })
  if (error) throw error
  setMessage(tr('เข้าสู่ระบบสำเร็จ', 'Login successful'))
}
} catch (error) {
  setMessage(
    error.message || tr('เกิดข้อผิดพลาด กรุณาลองใหม่', 'Something went wrong. Please try again.')
  )
}finally {
  setLoading(false)
}
}

  async function handleGoogleLogin() {
    setLoading(true)
    setMessage('')

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/booking`,
      },
    })

   if (error) {
  setMessage(
    tr(
      `เข้าสู่ระบบด้วย Google ไม่สำเร็จ: ${error.message}`,
      `Google sign-in failed: ${error.message}`
    )
  )
  setLoading(false)
}
  }

  async function handleCompleteProfile(event) {
    event.preventDefault()
    if (!user) return

    setLoading(true)
    setMessage('')

    try {
      const normalizedPhone = phone.replace(/[^0-9]/g, '')
      const normalizedName = fullName.trim()

      if (!normalizedName) throw new Error(tr('กรุณากรอกชื่อ-นามสกุล', 'Please enter your full name.'))
      if (normalizedPhone.length < 9 || normalizedPhone.length > 15) {
        throw new Error(   tr('กรุณากรอกเบอร์โทรศัพท์ 9–15 หลัก', 'Please enter a phone number with 9–15 digits.') )
      }

      const { data, error } = await supabase
        .from('customers')
        .insert({
          auth_user_id: user.id,
          full_name: normalizedName,
          phone: normalizedPhone,
          email: user.email,
          marketing_consent: false,
        })
        .select('id, full_name, phone, email')
        .single()

      if (error) {
        if (error.code === '23505') {
          const { data: existing, error: readError } = await supabase
            .from('customers')
            .select('id, full_name, phone, email')
            .eq('auth_user_id', user.id)
            .maybeSingle()

          if (readError) throw readError
          if (existing) {
  setCustomer(existing)
  setMessage(tr('พบข้อมูลสมาชิกเดิมแล้ว', 'Existing member information found.'))
  return
}
}
throw error
}

setCustomer(data)
setMessage(tr('บันทึกข้อมูลสมาชิกเรียบร้อยแล้ว', 'Member information saved successfully.'))
} catch (error) {
  setMessage(
    error.message || tr('บันทึกข้อมูลไม่สำเร็จ', 'Failed to save member information.')
  )
} finally {
  setLoading(false)
}
}

  function startAccountEdit() {
    setAccountEditName(customer?.full_name || '')
    setAccountEditPhone(customer?.phone || '')
    setAccountEditing(true)
    setMessage('')
  }

  function startBarberAccountEdit() {
    setBarberAccountName(staffProfile?.full_name || '')
    setBarberAccountPhone(staffProfile?.phone || '')
    setMessage('')
  }

  async function handleBarberAvatarUpload(event) {
    const file = event.target.files?.[0]
    if (!file || !user || !isBarber) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setMessage(tr('กรุณาเลือกรูป JPG, PNG หรือ WebP', 'Choose a JPG, PNG, or WebP image.')); setAvatarFileInputKey(v => v + 1); return }
    if (file.size > 5 * 1024 * 1024) { setMessage(tr('\u0e02\u0e19\u0e32\u0e14\u0e44\u0e1f\u0e25\u0e4c\u0e15\u0e49\u0e2d\u0e07\u0e44\u0e21\u0e48\u0e40\u0e01\u0e34\u0e19 5 MB', 'Image must be 5 MB or smaller.')); setAvatarFileInputKey(v => v + 1); return }
    setAvatarUploading(true); setMessage('')
    try {
      const image = new Image(); const sourceUrl = URL.createObjectURL(file)
      try {
        await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(new Error('Could not read this image.')); image.src = sourceUrl })
        const scale = Math.min(1, 640 / Math.max(image.naturalWidth, image.naturalHeight))
        const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(image.naturalWidth * scale)); canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
        const context = canvas.getContext('2d'); if (!context) throw new Error('Image processing is not supported on this device.')
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.86)); if (!blob) throw new Error('Could not process this image.')
        const path = user.id + '/avatar.jpg'
        const { error: uploadError } = await supabase.storage.from('fade-avatars').upload(path, blob, { contentType: 'image/jpeg', upsert: true, cacheControl: '3600' }); if (uploadError) throw uploadError
        const { data: publicData } = supabase.storage.from('fade-avatars').getPublicUrl(path)
        const { data, error } = await supabase.from('profiles').update({ avatar_url: publicData.publicUrl + '?v=' + Date.now() }).eq('id', user.id).eq('role', 'barber').select('id, full_name, phone, role, is_active, avatar_url').single()
        if (error) throw error; setStaffProfile(data); setMessage(tr('อัปเดตรูปโปรไฟล์เรียบร้อยแล้ว', 'Profile photo updated successfully.'))
      } finally { URL.revokeObjectURL(sourceUrl) }
    } catch (error) { console.error('handleBarberAvatarUpload:', error); setMessage(error.message || tr('อัปโหลดรูปไม่สำเร็จ', 'Could not upload profile photo.')) }
    finally { setAvatarUploading(false); setAvatarFileInputKey(v => v + 1) }
  }
  async function removeBarberAvatar() {
    if (!user || !isBarber || !staffProfile?.avatar_url || avatarUploading) return
    if (!window.confirm(tr('\u0e15\u0e49\u0e2d\u0e07\u0e01\u0e32\u0e23\u0e19\u0e33\u0e23\u0e39\u0e1b\u0e42\u0e1b\u0e23\u0e44\u0e1f\u0e25\u0e4c\u0e2d\u0e2d\u0e01\u0e43\u0e0a\u0e48\u0e2b\u0e23\u0e37\u0e2d\u0e44\u0e21\u0e48?', 'Remove your profile photo?'))) return
    setAvatarUploading(true); setMessage('')
    try {
      const { data, error } = await supabase.from('profiles').update({ avatar_url: null }).eq('id', user.id).eq('role', 'barber').select('id, full_name, phone, role, is_active, avatar_url').single()
      if (error) throw error
      const { error: storageError } = await supabase.storage.from('fade-avatars').remove([user.id + '/avatar.jpg'])
      if (storageError) console.warn('Avatar file cleanup:', storageError.message)
      setStaffProfile(data); setMessage(tr('\u0e19\u0e33\u0e23\u0e39\u0e1b\u0e42\u0e1b\u0e23\u0e44\u0e1f\u0e25\u0e4c\u0e2d\u0e2d\u0e01\u0e41\u0e25\u0e49\u0e27', 'Profile photo removed.'))
      await loadBookingData()
    } catch (error) { console.error('removeBarberAvatar:', error); setMessage(error.message || tr('\u0e44\u0e21\u0e48\u0e2a\u0e32\u0e21\u0e32\u0e23\u0e16\u0e19\u0e33\u0e23\u0e39\u0e1b\u0e2d\u0e2d\u0e01\u0e44\u0e14\u0e49', 'Could not remove profile photo.')) }
    finally { setAvatarUploading(false) }
  }

  async function saveBarberAccountDetails(event) {
    event.preventDefault()
    if (!user || !isBarber) return
    const normalizedName = barberAccountName.trim()
    const normalizedPhone = barberAccountPhone.replace(/[^0-9]/g, '')
    if (!normalizedName) {
      setMessage(tr('กรุณากรอกชื่อ-นามสกุล', 'Please enter your full name.'))
      return
    }
    if (normalizedPhone.length < 9 || normalizedPhone.length > 15) {
      setMessage(tr('กรุณากรอกเบอร์โทรศัพท์ 9–15 หลัก', 'Please enter a phone number with 9–15 digits.'))
      return
    }
    setBarberAccountSaving(true)
    setMessage('')
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({ full_name: normalizedName, phone: normalizedPhone })
        .eq('id', user.id)
        .select('id, full_name, phone, role, is_active, avatar_url')
        .single()
      if (error) throw error
      if (!data) throw new Error(tr('ไม่พบข้อมูลบัญชีช่าง', 'Barber account could not be found.'))
      setStaffProfile(data)
      await supabase.auth.updateUser({
        data: { ...user.user_metadata, full_name: normalizedName, phone: normalizedPhone },
      })
      setMessage(tr('บันทึกข้อมูลบัญชีเรียบร้อยแล้ว', 'Account details saved successfully.'))
    } catch (error) {
      console.error('saveBarberAccountDetails:', error)
      setMessage(error.message || tr('ไม่สามารถบันทึกข้อมูลบัญชีได้', 'Could not save account details.'))
    } finally {
      setBarberAccountSaving(false)
    }
  }

  async function saveAccountDetails(event) {
    event.preventDefault()
    if (!user || !customer?.id) return
    const normalizedName = accountEditName.trim()
    const normalizedPhone = accountEditPhone.replace(/[^0-9]/g, '')
    if (!normalizedName) {
      setMessage(tr('กรุณากรอกชื่อ-นามสกุล', 'Please enter your full name.'))
      return
    }
    if (normalizedPhone.length < 9 || normalizedPhone.length > 15) {
      setMessage(tr('กรุณากรอกเบอร์โทรศัพท์ 9–15 หลัก', 'Please enter a phone number with 9–15 digits.'))
      return
    }
    setAccountSaving(true)
    setMessage('')
    try {
      const { data, error } = await supabase
        .from('customers')
        .update({ full_name: normalizedName, phone: normalizedPhone })
        .eq('id', customer.id)
        .eq('auth_user_id', user.id)
        .select('id, full_name, phone, email')
        .single()
      if (error) throw error
      if (!data) throw new Error(tr('ไม่พบข้อมูลสมาชิกที่ต้องการแก้ไข', 'Member profile could not be found.'))
      setCustomer(data)
      setAccountEditing(false)
      const { error: metadataError } = await supabase.auth.updateUser({
        data: { ...user.user_metadata, full_name: normalizedName, phone: normalizedPhone },
      })
      if (metadataError) console.warn('Could not sync account metadata:', metadataError.message)
      setMessage(tr('อัปเดตชื่อและเบอร์โทรศัพท์ในระบบเรียบร้อยแล้ว', 'Your name and phone number have been updated.'))
    } catch (error) {
      console.error('saveAccountDetails:', error)
      setMessage(error.message || tr('ไม่สามารถอัปเดตข้อมูลบัญชีได้', 'Could not update account details.'))
    } finally {
      setAccountSaving(false)
    }
  }

 async function handleBooking(event) {
  event.preventDefault()
  setLoading(true)
  setMessage('')
  setBookingResult(null)

  try {
    if (!user || !customer) {
      throw new Error(tr('กรุณาเข้าสู่ระบบก่อนจองคิว', 'Please log in before booking.'))
    }

    if (!selectedService) {
      throw new Error(tr('กรุณาเลือกบริการ', 'Please select a service.'))
    }

    if (!selectedDate || !selectedTime) {
      throw new Error(tr('กรุณาเลือกวันที่และเวลา', 'Please select a date and time.'))
    }
    const bookingWeekday = new Date(`${selectedDate}T12:00:00+07:00`).getUTCDay()
    if (shopClosedDays.includes(bookingWeekday)) {
      throw new Error(tr('ร้านปิดให้บริการในวันที่เลือก', 'The shop is closed on the selected date.'))
    }

    const startsAt = new Date(`${selectedDate}T${selectedTime}:00+07:00`)

    if (Number.isNaN(startsAt.getTime()) || startsAt <= new Date()) {
      throw new Error(tr('กรุณาเลือกเวลาในอนาคต', 'Please select a future time.'))
    }

    const maxDate = new Date()
    maxDate.setDate(maxDate.getDate() + 14)

    if (startsAt > maxDate) {
      throw new Error(tr('จองล่วงหน้าได้ไม่เกิน 14 วัน', 'Bookings can be made up to 14 days in advance.'))
    }

    const { data, error } = await supabase.rpc('create_customer_booking', {
      p_service_id: selectedService,
      p_starts_at: startsAt.toISOString(),
      p_barber_id: selectedBarber || null,
    })

    if (error) throw error

    const result = Array.isArray(data) ? data[0] : data

    if (!result) {
      throw new Error(tr('ระบบไม่ได้ส่งข้อมูลยืนยันการจองกลับมา', 'The booking system did not return confirmation details.'))
    }

    setBookingResult(result)
    setShowBookingModal(false)
    await loadPublicAvailability()
    setMessage(tr('จองคิวสำเร็จแล้ว!', 'Booking successful!'))

    await loadBookings()
  } catch (error) {
    setMessage(error.message || tr('จองคิวไม่สำเร็จ', 'Booking failed.'))
  } finally {
    setLoading(false)
  }
}

  async function handleCancelBooking(bookingId) {
    if (!window.confirm(tr('ต้องการยกเลิกการจองคิวนี้ใช่หรือไม่?', 'Are you sure you want to cancel this booking?'))) return

    setLoading(true)
    setMessage('')

    try {
      const { error } = await supabase.rpc('cancel_customer_booking', {
        p_booking_id: bookingId,
      })
      if (error) throw error

      setMessage(tr('ยกเลิกการจองเรียบร้อยแล้ว', 'Booking cancelled successfully.'))
      await loadBookings()
    } catch (error) {
      setMessage(error.message || tr('ยกเลิกการจองไม่สำเร็จ', 'Failed to cancel booking.'))
    } finally {
      setLoading(false)
    }
  }

  async function handleCustomerRoleChange(customer, nextRole) {
    if (!isOwner || !customer?.id || !customer.auth_user_id) return
    const currentRole = customer.role || 'customer'
    if (!['customer', 'barber', 'owner'].includes(nextRole) || nextRole === currentRole) return
    const roleNames = { customer: 'Customer', barber: 'Barber', owner: 'Owner' }
    if (!window.confirm(tr(
      `ยืนยันเปลี่ยน Role จาก ${roleNames[currentRole]} เป็น ${roleNames[nextRole]} ใช่หรือไม่?`,
      `Change role from ${roleNames[currentRole]} to ${roleNames[nextRole]}?`
    ))) return

    setCustomerEditSaving(true)
    try {
      const { data, error } = await supabase.rpc('owner_set_customer_role', {
        p_customer_id: customer.id,
        p_role: nextRole,
      })
      if (error) throw error
      const updatedRole = Array.isArray(data) ? data[0]?.role : data?.role
      if (updatedRole !== nextRole) throw new Error(tr('ระบบไม่สามารถยืนยัน Role ใหม่ได้', 'The new role could not be verified.'))
      setSelectedCustomer(prev => prev && String(prev.id) === String(customer.id) ? { ...prev, role: nextRole } : prev)
      setOwnerCustomers(prev => prev.map(item => String(item.id) === String(customer.id) ? { ...item, role: nextRole } : item))
      await Promise.all([loadOwnerCustomers(), loadBookingData()])
      setSelectedCustomer(null)
      alert(tr('เปลี่ยน Role สำเร็จแล้ว', 'Account role updated successfully.'))
    } catch (error) {
      console.error('handleCustomerRoleChange:', error)
      alert(error.message || tr('ไม่สามารถเปลี่ยน Role ได้', 'Could not update account role.'))
    } finally {
      setCustomerEditSaving(false)
    }
  }

  function startCustomerEdit(customer) {
    if (!customer?.id) return
    setEditingCustomerId(String(customer.id))
    setCustomerEditName(customer.full_name || '')
    setCustomerEditPhone(customer.phone || '')
    setCustomerEditNotes(customer.notes || '')
  }

  async function saveCustomerDetails(customerId) {
    if (!customerId || !customerEditName.trim() || !customerEditPhone.trim()) {
      alert(tr('กรุณากรอกชื่อลูกค้าและเบอร์โทรศัพท์', 'Please enter the customer name and phone number.'))
      return
    }

    setCustomerEditSaving(true)
    try {
      const { data, error } = await supabase.rpc('update_customer_staff_details', {
        p_customer_id: customerId,
        p_full_name: customerEditName.trim(),
        p_phone: customerEditPhone.trim(),
        p_notes: customerEditNotes.trim() || null,
      })
      if (error) throw error

      const updated = data || {
        id: customerId,
        full_name: customerEditName.trim(),
        phone: customerEditPhone.trim(),
        notes: customerEditNotes.trim() || null,
      }

      setSelectedCustomer(prev =>
        prev && String(prev.id) === String(customerId) ? { ...prev, ...updated } : prev
      )
      setOwnerCustomers(prev =>
        prev.map(item => String(item.id) === String(customerId) ? { ...item, ...updated } : item)
      )
      setOwnerBookings(prev =>
        prev.map(item =>
          String(item.customer?.id) === String(customerId)
            ? { ...item, customer: { ...item.customer, ...updated } }
            : item
        )
      )
      setSelectedStaffBooking(prev =>
        prev && String(prev.customer?.id) === String(customerId)
          ? { ...prev, customer: { ...prev.customer, ...updated } }
          : prev
      )

      setEditingCustomerId('')
      alert(tr('บันทึกข้อมูลลูกค้าเรียบร้อยแล้ว', 'Customer details saved successfully.'))
    } catch (error) {
      console.error('saveCustomerDetails:', error)
      alert(error.message || tr('ไม่สามารถบันทึกข้อมูลลูกค้าได้', 'Could not save customer details.'))
    } finally {
      setCustomerEditSaving(false)
    }
  }

  function renderCustomerEditForm(customerId) {
    return (
      <div className="customer-edit-form">
        <label>
          {tr('ชื่อลูกค้า', 'Customer name')}
          <input
            value={customerEditName}
            onChange={event => setCustomerEditName(event.target.value)}
            disabled={customerEditSaving}
          />
        </label>
        <label>
          {tr('เบอร์โทรศัพท์', 'Phone number')}
          <input
            value={customerEditPhone}
            onChange={event => setCustomerEditPhone(event.target.value)}
            disabled={customerEditSaving}
          />
        </label>
        <label>
          {customerEditNotes.trim()
            ? tr('✏️ แก้ไขบันทึก', '✏️ Edit notes')
            : tr('+ เพิ่มบันทึกเพิ่มเติม', '+ Add notes')}
          <textarea
            value={customerEditNotes}
            onChange={event => setCustomerEditNotes(event.target.value)}
            rows={3}
            disabled={customerEditSaving}
          />
        </label>
        <div className="staff-modal-actions">
          <button
            type="button"
            onClick={() => saveCustomerDetails(customerId)}
            disabled={customerEditSaving}
          >
            {customerEditSaving ? tr('กำลังบันทึก...', 'Saving...') : tr('บันทึก', 'Save')}
          </button>
          <button
            type="button"
            onClick={() => setEditingCustomerId('')}
            disabled={customerEditSaving}
          >
            {tr('ยกเลิก', 'Cancel')}
          </button>
        </div>
      </div>
    )
  }

  async function handleStaffBookingUpdate(bookingId, updates) {
    setLoading(true)
    setMessage('')
    try {
      const { data, error } = await supabase
        .from('bookings')
        .update(updates)
        .eq('id', bookingId)
        .select('id')
        .maybeSingle()
      if (error) throw error
      if (!data?.id) throw new Error(tr('ไม่พบคิวหรือไม่มีสิทธิ์แก้ไข', 'Booking not found or you do not have permission to update it.'))
      setMessage(tr('อัปเดตคิวเรียบร้อยแล้ว', 'Booking updated.'))
      await loadOwnerBookings()
      return true
    } catch (error) {
      setMessage(error.message || tr('ไม่สามารถอัปเดตคิวได้', 'Could not update booking.'))
      return false
    } finally {
      setLoading(false)
    }
  }

  async function handleOwnerAddWalkInBooking(event) {
    event.preventDefault()
    if (!isStaffDashboard || ownerWalkInSaving) return
    const service = services.find(item => String(item.id) === String(ownerWalkInService))
    if (!service || !ownerWalkInBarber || !ownerWalkInTime) {
      setMessage(tr('กรุณาเลือกบริการ ช่าง และเวลาให้ครบถ้วน', 'Please select a service, barber and time.'))
      return
    }
    const today = bangkokDate()
    const startsAt = new Date(today + 'T' + ownerWalkInTime + ':00+07:00')
    const endsAt = new Date(startsAt.getTime() + Number(service.duration_minutes || 60) * 60000)
    const shopClose = new Date(today + 'T20:00:00+07:00')
    if (endsAt > shopClose) {
      setMessage(tr('บริการนี้สิ้นสุดเกินเวลาปิดร้าน 20:00 น.', 'This service would finish after the 20:00 closing time.'))
      return
    }
    setOwnerWalkInSaving(true)
    setMessage('')
    try {
      const { data, error } = await supabase.rpc('create_owner_walkin_booking', {
        p_customer_name: ownerWalkInName.trim(),
        p_customer_phone: ownerWalkInPhone.trim(),
        p_customer_email: ownerWalkInEmail.trim(),
        p_service_id: ownerWalkInService,
        p_starts_at: startsAt.toISOString(),
        p_barber_id: ownerWalkInBarber,
      })
      if (error) throw error
      const created = Array.isArray(data) ? data[0] : data
      if (!created?.booking_id) {
        throw new Error(tr('ระบบไม่ได้ส่งข้อมูลยืนยันการเพิ่มคิวกลับมา', 'The booking system did not return confirmation details.'))
      }
      setMessage(tr('เพิ่มคิวหน้าร้านเรียบร้อยแล้ว', 'Walk-in booking added successfully.') + (created.queue_number ? ' · ' + tr('คิวที่', 'Queue') + ' ' + created.queue_number : ''))
      setOwnerWalkInName('')
      setOwnerWalkInPhone('')
      setOwnerWalkInEmail('')
      setOwnerWalkInService('')
      setShowWalkInServiceOptions(false)
      setOwnerWalkInBarber('')
      setOwnerWalkInTime('')
      setShowOwnerAddBooking(false)
      await Promise.all([loadOwnerBookings(), loadStaffAvailability()])
    } catch (error) {
      setMessage(error?.message || tr('ไม่สามารถเพิ่มคิวได้ กรุณาลองอีกครั้ง', 'Could not add the booking. Please try again.'))
    } finally {
      setOwnerWalkInSaving(false)
    }
  }

  async function handleStaffCancelBooking(booking) {
    if (!isStaffDashboard || !booking?.id || ['Cancelled', 'Completed', 'No Show'].includes(booking.status)) return
    const customerName = booking.customer?.full_name || tr('\u0e25\u0e39\u0e01\u0e04\u0e49\u0e32', 'this customer')
    if (!window.confirm('Cancel ' + customerName + "'s booking? This will release the time slot.")) return
    setLoading(true)
    try {
      if (isOwner) {
        const { error } = await supabase.rpc('owner_cancel_booking', {
          p_booking_id: booking.id,
          p_reason: 'Cancelled by shop owner',
        })
        if (error) throw error
      } else {
        const { data, error } = await supabase
          .from('bookings')
          .update({
            status: 'Cancelled',
            cancelled_at: new Date().toISOString(),
            cancelled_by: user.id,
            cancellation_reason: 'Cancelled by barber',
            updated_at: new Date().toISOString(),
          })
          .eq('id', booking.id)
          .select('id')
          .maybeSingle()
        if (error) throw error
        if (!data?.id) throw new Error(tr('ไม่พบคิวหรือไม่มีสิทธิ์ยกเลิก', 'Booking not found or you do not have permission to cancel it.'))
      }
      setSelectedStaffBooking(prev => prev && String(prev.id) === String(booking.id) ? { ...prev, status: 'Cancelled' } : prev)
      setMessage(tr('\u0e22\u0e01\u0e40\u0e25\u0e34\u0e01\u0e04\u0e34\u0e27\u0e40\u0e23\u0e35\u0e22\u0e1a\u0e23\u0e49\u0e2d\u0e22\u0e41\u0e25\u0e49\u0e27', 'Booking cancelled successfully.'))
      await loadOwnerBookings()
    } catch (error) {
      setMessage(error.message || tr('\u0e44\u0e21\u0e48\u0e2a\u0e32\u0e21\u0e32\u0e23\u0e16\u0e22\u0e01\u0e40\u0e25\u0e34\u0e01\u0e04\u0e34\u0e27\u0e44\u0e14\u0e49', 'Could not cancel booking.'))
    } finally {
      setLoading(false)
    }
  }
  async function handleToggleScheduleBlock(barberId, hour) {
    const existingBlock = getScheduleBlock(barberId, hour)

    if (existingBlock) {
      if (!window.confirm(tr('ต้องการปลด Block ช่วงเวลานี้ใช่หรือไม่?', 'Unblock this time slot?'))) return
      setLoading(true)
      const { error } = await supabase
        .from('barber_time_blocks')
        .delete()
        .eq('id', existingBlock.id)
      if (error) {
        setMessage(error.message)
      } else {
        setMessage(tr('เปิดช่วงเวลากลับมาแล้ว', 'Time slot is open again.'))
      }
      await loadStaffAvailability()
      setLoading(false)
      return
    }

    if (getScheduleBooking(barberId, hour) || isScheduleDayOff(barberId)) {
      setMessage(tr('ช่วงเวลานี้มีคิวหรือเป็นวันหยุดอยู่แล้ว', 'This slot is already booked or is a day off.'))
      return
    }

    const startsAt = new Date(
      `${scheduleDate}T${String(hour).padStart(2, '0')}:00:00+07:00`
    )
    const endsAt = new Date(startsAt.getTime() + 60 * 60 * 1000)
    if (startsAt <= new Date()) {
      setMessage(tr('ไม่สามารถ Block เวลาในอดีตได้', 'Past time slots cannot be blocked.'))
      return
    }

    setLoading(true)
    const { error } = await supabase.from('barber_time_blocks').insert({
      barber_id: barberId,
      starts_at: startsAt.toISOString(),
      ends_at: endsAt.toISOString(),
    })
    if (error) {
      setMessage(error.message)
    } else {
      setMessage(tr('Block ช่วงเวลาเรียบร้อยแล้ว', 'Time slot blocked.'))
    }
    await loadStaffAvailability()
    setLoading(false)
  }

  async function handleShopClosedDayChange(weekday, enabled) {
    setLoading(true)
    const result = enabled
      ? await supabase.from('shop_weekly_closed_days').upsert({ weekday: Number(weekday) })
      : await supabase.from('shop_weekly_closed_days').delete().eq('weekday', Number(weekday))
    if (result.error) setMessage(result.error.message)
    else setMessage(tr('บันทึกวันปิดร้านแล้ว', 'Shop closed day saved.'))
    await loadStaffAvailability()
    setLoading(false)
  }

  async function handleWeeklyDayOffChange(barberId, weekday, enabled) {
    const existing = weeklyDaysOff.find(
      (item) =>
        String(item.barber_id) === String(barberId) &&
        Number(item.weekday) === Number(weekday)
    )

    setLoading(true)
    let error = null
    if (enabled && !existing) {
      const result = await supabase
        .from('barber_weekly_days_off')
        .insert({ barber_id: barberId, weekday: Number(weekday) })
      error = result.error
    } else if (!enabled && existing) {
      const result = await supabase
        .from('barber_weekly_days_off')
        .delete()
        .eq('barber_id', barberId)
        .eq('weekday', Number(weekday))
      error = result.error
    }

    if (error) {
      setMessage(error.message)
    } else {
      setMessage(tr('บันทึกวันหยุดประจำสัปดาห์แล้ว', 'Weekly day off saved.'))
    }
    await loadStaffAvailability()
    setLoading(false)
  }

  async function handleDeleteStaffBooking(booking) {
    if (!isOwner || !booking?.id) return
    const confirmed = window.confirm(tr('ยืนยันลบคิวนี้ถาวรใช่หรือไม่? เมื่อลบแล้วจะไม่สามารถกู้คืนได้ และสามารถสร้างคิวใหม่ได้', 'Permanently delete this booking? This cannot be undone. You can create a new booking afterward.'))
    if (!confirmed) return
    setLoading(true)
    const { error } = await supabase.from('bookings').delete().eq('id', booking.id)
    if (error) {
      setMessage(error.message)
      setLoading(false)
      return
    }
    setOwnerBookings((previous) => previous.filter((item) => item.id !== booking.id))
    setSelectedStaffBooking(null)
    setMessage(tr('ลบคิวเรียบร้อยแล้ว สามารถลงคิวใหม่ได้', 'Booking deleted. You can create a new booking.'))
    setLoading(false)
  }
  async function handleLogout() {
    setLoading(true)
    setMessage('')

    const { error } = await supabase.auth.signOut()
    if (error) {
      setMessage(error.message)
      setLoading(false)
      return
    }

    setShowLogoutConfirm(false)
    setCustomer(null)
    setStaffProfile(null)
    setBookingResult(null)
    setOwnerBookings([])
    navigate('/login', true)
    setLoading(false)
  }

 async function handleForgotPassword() {
  if (!email.trim()) {
    setMessage(tr('กรุณากรอกอีเมลก่อน', 'Please enter your email address first.'))
    return
  }

  setLoading(true)
  setMessage('')

  const { error } = await supabase.auth.resetPasswordForEmail(
    email.trim(),
    { redirectTo: `${window.location.origin}/reset-password` }
  )

  setMessage(
    error
      ? error.message
      : tr(
          'ส่งลิงก์ตั้งรหัสผ่านใหม่ไปยังอีเมลแล้ว',
          'A password reset link has been sent to your email.'
        )
  )

  setLoading(false)
}

async function handleUpdatePassword() {
  setMessage('')

  if (newPassword.length < 6) {
    setMessage(tr('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร', 'Password must be at least 6 characters.'))
    return
  }

  if (newPassword !== confirmPassword) {
    setMessage(tr('รหัสผ่านทั้งสองช่องไม่ตรงกัน', 'The passwords do not match.'))
    return
  }

  setLoading(true)

  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  })

  if (error) {
    setMessage(error.message)
    setLoading(false)
    return
  }

  const { error: signOutError } = await supabase.auth.signOut()

  if (signOutError) {
    setMessage(tr('เปลี่ยนรหัสผ่านสำเร็จ กรุณาเข้าสู่ระบบใหม่', 'Password changed successfully. Please sign in again.'))
    setLoading(false)
    return
  }

  setNewPassword('')
  setConfirmPassword('')
  setRecoveryReady(false)
  setMessage(tr('เปลี่ยนรหัสผ่านสำเร็จ กรุณาเข้าสู่ระบบด้วยรหัสผ่านใหม่', 'Password changed successfully. Please sign in with your new password.'))

  navigate('/login', true)
  setLoading(false)
}

  const chosenService = useMemo(
    () => services.find((service) => service.id === selectedService),
    [services, selectedService]
  )

  const availableTimes = useMemo(() => {
    const times = []

    for (let hour = 10; hour <= 20; hour += 1) {
      const time = `${String(hour).padStart(2, '0')}:00`

      if (
        chosenService &&
        hour * 60 + Number(chosenService.duration_minutes || 0) > 20 * 60
      ) {
        continue
      }

      const slot = new Date(`${selectedDate}T${time}:00+07:00`)
      const duration = Number(chosenService?.duration_minutes || 60)
      const slotEnd = new Date(slot.getTime() + duration * 60 * 1000)
      const closing = new Date(`${selectedDate}T20:00:00+07:00`)
      if (slot <= new Date() || slotEnd > closing) continue

      const eligibleBarbers = selectedBarber
        ? barbers.filter((barber) => barber.id === selectedBarber)
        : barbers
      const hasAvailableBarber = eligibleBarbers.some((barber) => {
        return !publicAvailability.some((item) => {
          if (item.barber_id !== barber.id) return false
          return slot < new Date(item.ends_at) && slotEnd > new Date(item.starts_at)
        })
      })
      if (hasAvailableBarber) times.push(time)
    }

    return times
  }, [selectedDate, chosenService, selectedBarber, barbers, publicAvailability])

  const today = bangkokDate()
const scheduleBookings = ownerBookings.filter((booking) => {
  return bangkokDate(new Date(booking.starts_at)) === scheduleDate
})

const scheduleHours = Array.from(
  { length: 10 },
  (_, index) => index + 10
)

const selectedWeekday = new Date(`${selectedDate}T12:00:00+07:00`).getUTCDay()
const isSelectedDateShopClosed = shopClosedDays.includes(selectedWeekday)

const isSelectedDurationWindowUnavailable = (() => {
  const duration = Number(chosenService?.duration_minutes || 0)
  if (duration <= 60 || !selectedTime || isSelectedDateShopClosed) return false
  const start = new Date(selectedDate + 'T' + selectedTime + ':00+07:00')
  if (start <= new Date()) return false
  const end = new Date(start.getTime() + duration * 60000)
  const closing = new Date(selectedDate + 'T20:00:00+07:00')
  if (end > closing) return true
  const eligibleBarbers = selectedBarber
    ? barbers.filter((barber) => barber.id === selectedBarber)
    : barbers
  if (!eligibleBarbers.length) return false
  return !eligibleBarbers.some((barber) => !publicAvailability.some((item) => {
    if (item.barber_id !== barber.id) return false
    return start < new Date(item.ends_at) && end > new Date(item.starts_at)
  }))
})()
const isCustomerSlotAvailable = (barberId, hour) => {
  if (isSelectedDateShopClosed || availabilityLoading || availabilityError) return false
  const duration = Number(chosenService?.duration_minutes || 60)
  const start = new Date(`${selectedDate}T${String(hour).padStart(2, '0')}:00:00+07:00`)
  const end = new Date(start.getTime() + duration * 60 * 1000)
  const closing = new Date(`${selectedDate}T20:00:00+07:00`)
  if (end > closing || start <= new Date()) return false
  return !publicAvailability.some((item) => {
    if (item.barber_id !== barberId) return false
    const occupiedStart = new Date(item.starts_at)
    const occupiedEnd = new Date(item.ends_at)
    return start < occupiedEnd && end > occupiedStart
  })
}

const getScheduleBooking = (barberId, hour) => {
  return scheduleBookings.find((booking) => {
    if (booking.barber_id !== barberId) return false
    if (['Cancelled', 'No Show'].includes(booking.status)) return false

    const start = new Date(booking.starts_at)
    const end = new Date(booking.ends_at)
    const slotStart = new Date(
      `${scheduleDate}T${String(hour).padStart(2, '0')}:00:00+07:00`
    )
    const slotEnd = new Date(slotStart.getTime() + 60 * 60 * 1000)
    return start < slotEnd && end > slotStart
  })
}

const scheduleWeekday = new Date(`${scheduleDate}T12:00:00+07:00`).getUTCDay()

const getScheduleBlock = (barberId, hour) => {
  const slotStart = new Date(
    `${scheduleDate}T${String(hour).padStart(2, '0')}:00:00+07:00`
  )
  const slotEnd = new Date(slotStart.getTime() + 60 * 60 * 1000)
  return staffTimeBlocks.find((block) => {
    if (String(block.barber_id) !== String(barberId)) return false
    return new Date(block.starts_at) < slotEnd && new Date(block.ends_at) > slotStart
  })
}

const scheduleIsShopClosed = shopClosedDays.includes(scheduleWeekday)

const isScheduleDayOff = (barberId) => scheduleIsShopClosed || weeklyDaysOff.some(
  (dayOff) =>
    String(dayOff.barber_id) === String(barberId) &&
    Number(dayOff.weekday) === scheduleWeekday
)

const renderStaffScheduleCell = (barber, hour) => {
  const booking = getScheduleBooking(barber.id, hour)
  if (booking) {
    return (
      <button
        type="button"
        className={`staff-booking-cell status-${String(booking.status || '').toLowerCase().replace(/\s+/g, '-')}`}
        onClick={() => setSelectedStaffBooking(booking)}
      >
        <strong>{booking.customer?.full_name || tr('ลูกค้า', 'Customer')}</strong>
        <small>{booking.service_name_snapshot || '-'}</small>
        {booking.source === 'Walk-in' && <small>{tr('Walk-in', 'Walk-in')}</small>}
      </button>
    )
  }

  if (isScheduleDayOff(barber.id)) {
    return <span className="staff-day-off-slot">{tr('วันหยุด', 'DAY OFF')}</span>
  }

  const block = getScheduleBlock(barber.id, hour)
  if (block) {
    return (
      <button
        type="button"
        className="staff-blocked-slot"
        onClick={() => setSelectedScheduleAction({ barber, hour, blocked: true })}
        disabled={loading}
        title={tr('กดเพื่อปลด Block', 'Click to unblock this time')}
      >
        {tr('BLOCKED · ปลด', 'BLOCKED · OPEN')}
      </button>
    )
  }

  const scheduleSlotStart = new Date(`${scheduleDate}T${String(hour).padStart(2, '0')}:00:00+07:00`)
  if (scheduleSlotStart <= new Date()) {
    return <span className="staff-day-off-slot">CLOSED</span>
  }

  return (
    <button
      type="button"
      className="staff-open-slot"
      onClick={() => setSelectedScheduleAction({ barber, hour, blocked: false })}
      disabled={loading}
      title={tr('กดเพื่อ Block เวลานี้', 'Click to block this time')}
    >
      +
    </button>
  )
}
  const maxBookingDate = bangkokDate(
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
  )

  const todayOwnerBookings = ownerBookings.filter(
    (booking) => bangkokDate(new Date(booking.starts_at)) === today
  )
  const todayWalkInBookings = todayOwnerBookings.filter((booking) => booking.source === 'Walk-in')
  const todayOnlineBookings = todayOwnerBookings.filter((booking) => booking.source !== 'Walk-in')
  const confirmedOwnerBookings = ownerBookings.filter(
    (booking) => booking.status === 'Confirmed'
  )
  const completedOwnerBookings = ownerBookings.filter(
    (booking) => booking.status === 'Completed'
  )
  const todayCompletedBookings = todayOwnerBookings.filter((booking) => booking.status === 'Completed')
  const todayCancelledBookings = todayOwnerBookings.filter((booking) => booking.status === 'Cancelled')
  const todayNoShowBookings = todayOwnerBookings.filter((booking) => booking.status === 'No Show')
  const todayRevenue = todayCompletedBookings.filter((booking) => booking.payment_status === 'Paid').reduce(
    (total, booking) => total + Number(booking.price_thb_snapshot || 0),
    0
  )
  const monthCompletedBookings = completedOwnerBookings.filter((booking) =>
    bangkokDate(new Date(booking.starts_at)).startsWith(today.slice(0, 7))
  )
  const monthRevenue = monthCompletedBookings.filter((booking) => booking.payment_status === 'Paid').reduce(
    (total, booking) => total + Number(booking.price_thb_snapshot || 0),
    0
  )
  const completedServicePerformance = Object.values(
    completedOwnerBookings.reduce((groups, booking) => {
      const key = `${booking.service_name_snapshot || 'Service'}|||${booking.barber?.full_name || 'Unassigned'}`
      if (!groups[key]) groups[key] = {
        service: booking.service_name_snapshot || 'Service',
        barber: booking.barber?.full_name || 'Unassigned',
        count: 0,
        revenue: 0,
      }
      groups[key].count += 1
      if (booking.payment_status === 'Paid') groups[key].revenue += Number(booking.price_thb_snapshot || 0)
      return groups
    }, {})
  ).sort((a, b) => b.count - a.count)

  const selectedCustomerBookings = selectedCustomer
    ? ownerBookings.filter((booking) => String(booking.customer?.id) === String(selectedCustomer.id))
    : []
  const selectedCustomerCompleted = selectedCustomerBookings.filter((booking) => booking.status === 'Completed')
  const selectedCustomerSpend = selectedCustomerCompleted.filter((booking) => booking.payment_status === 'Paid').reduce((sum, booking) => sum + Number(booking.price_thb_snapshot || 0), 0)
  const selectedCustomerLastVisit = selectedCustomerCompleted
    .slice().sort((a, b) => new Date(b.starts_at) - new Date(a.starts_at))[0]
  const selectedCustomerServices = Object.values(selectedCustomerCompleted.reduce((groups, booking) => {
    const name = booking.service_name_snapshot || 'Service'
    groups[name] = (groups[name] || 0) + 1
    return groups
  }, {})).length
    ? Object.entries(selectedCustomerCompleted.reduce((groups, booking) => {
        const name = booking.service_name_snapshot || 'Service'
        groups[name] = (groups[name] || 0) + 1
        return groups
      }, {})).sort((a, b) => b[1] - a[1])[0][0]
    : '-'

  if (!authInitialized || (user && profileLoading)) {
    return (
      <div className="app-shell">
        <header><div className="fade-reference-brand"><span>FADE</span><small>BARBER STUDIO</small></div></header>
        <main className="main">
          <StaffPageSkeleton />
          <p className="sr-only" role="status">กำลังตรวจสอบบัญชีของคุณ...</p>
        </main>
        {showBrandSplash && <div className="mickey-splash" aria-hidden="true"><strong>FADE</strong></div>}
        <footer>FADE BARBER STUDIO © 2026</footer>
      </div>
    )
  }

  return (
    <div className="app-shell">
<header className="app-header">
  <div className="fade-reference-brand"><span>FADE</span><small>BARBER STUDIO</small></div>

  {(['/', '/login', '/reset-password', '/booking', '/products', '/cart', '/account', '/owner', '/barber'].includes(route)) && (
    <div className="language-switch">
      <button
        type="button"
        className={language === 'th' ? 'active' : ''}
        onClick={() => setLanguage('th')}
      >
        TH
      </button>

      <button
        type="button"
        className={language === 'en' ? 'active' : ''}
        onClick={() => setLanguage('en')}
      >
        EN
      </button>
    </div>
  )}
</header>
      <main key={`${route}-${isStaffDashboard ? activeStaffPage : 'customer'}`} className="main">
        {route === '/reset-password' && recoveryReady && (
          <section className="auth-card">
            <span className="gold-text">FADE MEMBER</span>
            <h2>{tr('ตั้งรหัสผ่านใหม่', 'Reset Password')}</h2>
<p className="auth-description">
  {tr('กรุณากรอกรหัสผ่านใหม่ของคุณ', 'Please enter your new password.')}
</p>

            <form
              onSubmit={(event) => {
                event.preventDefault()
                handleUpdatePassword()
              }}
            >
              <label>{tr('รหัสผ่านใหม่', 'New Password')}</label>
              <input
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                autoComplete="new-password"
                minLength={6}
                required
              />

              <label>{tr('ยืนยันรหัสผ่านใหม่', 'Confirm New Password')}</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
                minLength={6}
                required
              />

              {message && <p>{message}</p>}

              <button type="submit" disabled={loading}>
              {loading
  ? tr('กำลังบันทึก...', 'Saving...')
  : tr('บันทึกรหัสผ่านใหม่', 'Save New Password')}
              </button>
            </form>
          </section>
        )}

        {!user && route === '/login' && (
          <section className="auth-card">
            <span className="gold-text">FADE MEMBER</span>
           <h2>
  {mode === 'login'
    ? tr('เข้าสู่ระบบ', 'Sign In')
    : tr('สมัครสมาชิก', 'Create Account')}
</h2>

<p className="auth-description">
  {tr('เข้าสู่ระบบเพื่อจองคิวร้านตัดผม', 'Sign in to book your appointment.')}
</p>

            <form onSubmit={handleSubmit}>
              {mode === 'register' && (
                <>
                  <label>{tr('ชื่อ-นามสกุล', 'Full Name')}</label>
                  <input
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    autoComplete="name"
                    required
                  />
                  <label>{tr('เบอร์โทรศัพท์', 'Phone Number')}</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    autoComplete="tel"
                    required
                  />
                </>
              )}

              <label>{tr('อีเมล', 'Email')}</label>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            <label>{tr('รหัสผ่าน', 'Password')}</label>
<input
  type="password"
  value={password}
  onChange={(event) => setPassword(event.target.value)}
  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
  required
/>

<button type="submit" disabled={loading}>
  {loading
    ? tr('กำลังดำเนินการ...', 'Please wait...')
    : mode === 'login'
      ? tr('เข้าสู่ระบบ', 'Sign In')
      : tr('สมัครสมาชิก', 'Create Account')}
</button>
</form>
{mode === 'login' && (
              <>
                <button
                  type="button"
                  className="text-button"
                  onClick={handleForgotPassword}
                  disabled={loading}
                >
                  {tr('ลืมรหัสผ่าน?', 'Forgot Password?')}
                </button>
                <button
                  type="button"
                  className="text-button"
                  onClick={handleGoogleLogin}
                  disabled={loading}
                >
                  {tr('เข้าสู่ระบบด้วย Google', 'Sign in with Google')}
                </button>
              </>
            )}

           <div className="auth-switch">
  {mode === 'login'
    ? tr('ยังไม่มีบัญชีสมาชิก?', "Don't have an account?")
    : tr('มีบัญชีสมาชิกแล้ว?', 'Already have an account?')}

  <button
    type="button"
    onClick={() => {
      setMode(mode === 'login' ? 'register' : 'login')
      setMessage('')
    }}
  >
    {mode === 'login'
      ? tr('สมัครสมาชิก', 'Sign Up')
      : tr('เข้าสู่ระบบ', 'Sign In')}
  </button>
</div>
          </section>
        )}

        {user && (isOwner || isBarber) && (route === '/owner' || route === '/barber') && (
          <>
          <button
            type="button"
            className="mobile-sidebar-toggle"
            aria-label="Open navigation menu"
            aria-controls="staff-navigation"
            aria-expanded={mobileSidebarOpen}
            onClick={() => setMobileSidebarOpen((open) => !open)}
          >
            <span className="hamburger-lines" aria-hidden="true"><i /><i /><i /></span>
          </button>
          {mobileSidebarOpen && <button type="button" className="staff-sidebar-backdrop" aria-label="Close navigation menu" onClick={() => setMobileSidebarOpen(false)} />}
          <aside id="staff-navigation" className={"staff-sidebar " + (mobileSidebarOpen ? "is-open" : "")} onClick={(event) => {
            if (event.target.closest('a')) setMobileSidebarOpen(false)
          }}>
  <div className="sidebar-brand">
    FADE<span>BARBER STUDIO</span>
  </div>

  <a
    href="#schedule"
    className={activeStaffPage === 'schedule' ? 'active' : ''}
    onClick={(e) => {
      e.preventDefault()
      setActiveStaffPage('schedule')
    }}
  >
    {tr('ตารางคิวร้าน', 'Shop Schedule')}
  </a>

  {isBarber && (
    <>
    <a
      href="#stock"
      className={activeStaffPage === 'stock' ? 'active' : ''}
      onClick={(e) => {
        e.preventDefault()
        setActiveStaffPage('stock')
      }}
    >
      {tr('สต๊อกสินค้า', 'Stock Inventory')}
    </a>
    <a
      href="#account"
      className={activeStaffPage === 'account' ? 'active' : ''}
      onClick={(e) => {
        e.preventDefault()
        startBarberAccountEdit()
        setActiveStaffPage('account')
        setMobileSidebarOpen(false)
      }}
    >
      {tr('แก้ไขบัญชี', 'Edit Account')}
    </a>
    </>
  )}

  {isOwner && (
    <>
      <a
        href="#reports"
        className={activeStaffPage === 'reports' ? 'active' : ''}
        onClick={(e) => {
          e.preventDefault()
          setActiveStaffPage('reports')
        }}
      >
        {tr('รายงานร้าน', 'Reports')}
      </a>

      <a
        href="#customers"
        className={activeStaffPage === 'customers' ? 'active' : ''}
        onClick={(e) => {
          e.preventDefault()
          setActiveStaffPage('customers')
        }}
      >
        {tr('\u0e08\u0e31\u0e14\u0e01\u0e32\u0e23 User', 'User Management')}
      </a>

      <a
        href="#products"
        className={activeStaffPage === 'products' ? 'active' : ''}
        onClick={(e) => {
          e.preventDefault()
          setActiveStaffPage('products')
        }}
      >
        {tr('\u0e08\u0e31\u0e14\u0e01\u0e32\u0e23\u0e2a\u0e34\u0e19\u0e04\u0e49\u0e32', 'Products')}
      </a>

      <a
        href="#barbers"
        className={activeStaffPage === 'barbers' ? 'active' : ''}
        onClick={(e) => {
          e.preventDefault()
          setActiveStaffPage('barbers')
        }}
      >
        {tr('จัดการช่างตัดผม', 'Barbers')}
      </a>

      <a
        href="#settings"
        className={activeStaffPage === 'settings' ? 'active' : ''}
        onClick={(e) => {
          e.preventDefault()
          setActiveStaffPage('settings')
        }}
      >
        {tr('ตั้งค่าร้าน', 'Settings')}
      </a>
    </>
  )}

  <button
    type="button"
    onClick={() => setShowLogoutConfirm(true)}
    disabled={loading}
  >
    {tr('ออกจากระบบ', 'Sign Out')}
  </button>
</aside>
          <section className="staff-workspace-heading">
            <div>
              <span className="gold-text">FADE BARBER STUDIO · {isOwner ? 'OWNER CONSOLE' : 'BARBER WORKSPACE'}</span>
              <h1>{isOwner ? tr('ระบบจัดการร้าน', 'Management Dashboard') : tr('พื้นที่ทำงานช่าง', 'Barber Workspace')}</h1>
              <p>{tr('ยินดีต้อนรับ', 'Welcome')}, {staffProfile?.full_name || user.email}</p>
            </div>
            <div className="workspace-meta">
              <span className="workspace-live"><i />{tr('ระบบพร้อมใช้งาน', 'SYSTEM ONLINE')}</span>
              <span>{new Date().toLocaleDateString(language === 'th' ? 'th-TH' : 'en-GB', { timeZone: 'Asia/Bangkok', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </div>
          </section>
          </>
        )}

        {user && isOwner && route === '/owner' && (
          <>
            {activeStaffPage === 'schedule' && (
              <>
            <section className="owner-kpi-grid motion-stagger" aria-label={tr('ภาพรวมวันนี้', 'Today at a glance')}>
              <article className="owner-kpi-card"><span>{tr('คิวทั้งหมดวันนี้', "Today's Bookings")}</span><strong><AnimatedNumber value={todayOwnerBookings.length} /></strong><small>{tr('รายการจอง', 'appointments')}</small></article>
              <article className="owner-kpi-card"><span>ONLINE</span><strong><AnimatedNumber value={todayOnlineBookings.length} /></strong><small>{tr('การจองออนไลน์', 'online bookings')}</small></article>
              <article className="owner-kpi-card"><span>WALK-IN</span><strong><AnimatedNumber value={todayWalkInBookings.length} /></strong><small>{tr('ลูกค้าหน้าร้าน', 'walk-in visits')}</small></article>
              <article className="owner-kpi-card"><span>{tr('เสร็จสิ้น', 'COMPLETED')}</span><strong><AnimatedNumber value={todayCompletedBookings.length} /></strong><small>{tr('ให้บริการแล้ว', 'served today')}</small></article>
              <article className="owner-kpi-card"><span>{tr('ยกเลิก', 'CANCELLED')}</span><strong><AnimatedNumber value={todayCancelledBookings.length} /></strong><small>{tr('รายการ', 'appointments')}</small></article>
              <article className="owner-kpi-card"><span>{tr('ไม่มาตามนัด', 'NO SHOW')}</span><strong><AnimatedNumber value={todayNoShowBookings.length} /></strong><small>{tr('รายการ', 'appointments')}</small></article>
              <article className="owner-kpi-card owner-kpi-revenue"><span>{tr('รายได้วันนี้', "TODAY'S REVENUE")}</span><strong>{money(todayRevenue)}</strong><small>{tr('เฉพาะบริการที่เสร็จสิ้น', 'completed services only')}</small></article>
            </section>
            <section id="staff-schedule" className="auth-card staff-schedule-section">
              <span className="gold-text">SHOP & BARBER DAILY SCHEDULE</span>
              <div className="staff-schedule-heading">
                <div>
                  <h2>{tr('ตารางคิวช่างและคิวร้าน', 'Shop & Barber Schedule')}</h2>
                  <p>{tr('รวมคิวทุกคนไว้หน้าเดียว โดยแถวเป็นเวลาและคอลัมน์เป็นช่าง · คลิกคิวเพื่อจัดการ หรือกด + เพื่อ Block เวลา', 'All barbers in one view: time rows and barber columns. Select a booking to manage it, or press + to choose an action.')}</p>
                </div>
                <label>{tr('วันที่', 'Date')}
                  <input type="date" value={scheduleDate} onChange={(event) => setScheduleDate(event.target.value)} />
                </label>
              </div>
              <div className="customer-schedule-scroll">
                <table className="staff-schedule-table schedule-time-grid">
                  <thead>
                    <tr>
                      <th>{tr('เวลา', 'Time')}</th>
                      {barbers.map((barber) => <th key={barber.id}><div className="customer-barber-heading">{barber.avatar_url ? <img src={barber.avatar_url} alt="" loading="lazy" /> : <span className="customer-barber-avatar-fallback">{(barber.full_name || 'B').trim().charAt(0).toUpperCase()}</span>}<span>{barber.full_name}</span></div></th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {scheduleHours.map((hour) => (
                      <tr key={hour}>
                        <th>{String(hour).padStart(2, '0')}:00</th>
                        {barbers.map((barber) => (
                          <td key={barber.id}>{renderStaffScheduleCell(barber, hour)}</td>
                        ))}
                      </tr>
                    ))}
                    {!barbers.length && <tr><td colSpan={1}>{tr('ไม่พบรายชื่อช่าง', 'No barbers found.')}</td></tr>}
                  </tbody>
                </table>
              </div>
              <div className="schedule-refresh-footer">
                <button type="button" className="schedule-refresh-button" onClick={() => { loadOwnerBookings(); loadStaffAvailability() }} disabled={loading}>
                  {loading ? tr('กำลังโหลด...','Loading...') : tr('รีเฟรชตาราง','Refresh Schedule')}
                </button>
              </div>

            </section>
              </>
            )}

            {activeStaffPage === 'products' && <ProductsPage tr={tr} />}

            {activeStaffPage === 'reports' && (
              <>
            <section id="owner-reports" className="auth-card owner-reports-section">
              <span className="gold-text">OWNER REPORTS</span>
              <h2>{tr('รายงานยอดขายและบริการ', 'Sales & Service Reports')}</h2>
<section className="auth-card today-overview">
  <span className="gold-text">TODAY OVERVIEW</span>
  <h2>{tr('ภาพรวมวันนี้', 'Today Overview')}</h2>

  <div className="booking-summary">

    <div className="summary-row">
      <span>{tr('คิววันนี้', "Today's Bookings")}</span>
     <strong>
        {todayOwnerBookings.length} {tr('รายการ', 'bookings')}
     </strong>
    </div>

    <div className="summary-row">
      <span>{tr('คิวที่เสร็จสิ้นวันนี้', 'Completed Today')}</span>
      <strong>{todayCompletedBookings.length} {tr('รายการ', 'bookings')}</strong>
    </div>
    <div className="summary-row">
      <span>{tr('ยกเลิกวันนี้', 'Cancelled Today')}</span>
      <strong>{todayCancelledBookings.length} {tr('รายการ', 'bookings')}</strong>
    </div>
    <div className="summary-row">
      <span>{tr('ไม่มาตามนัดวันนี้', 'No-show Today')}</span>
      <strong>{todayNoShowBookings.length} {tr('รายการ', 'bookings')}</strong>
    </div>

    <div className="summary-row summary-revenue">
      <span>{tr('ยอดบริการที่เสร็จสิ้นวันนี้', "Today's Revenue")}</span>
      <strong>{money(todayRevenue)}</strong>
    </div>

  </div>

  <button
    type="button"
    className="refresh-button"
    onClick={loadOwnerBookings}
    disabled={loading}
  >
    {tr('รีเฟรชข้อมูล', 'Refresh Data')}
  </button>
</section>
              <div className="booking-summary">
                <div className="summary-row">
                  <span>{tr('รายได้เดือนนี้ (เฉพาะ Completed)', 'Monthly Revenue (Completed Only)')}</span>
                  <strong>{money(monthRevenue)}</strong>
                </div>
                <div className="summary-row">
                  <span>{tr('จำนวนบริการที่เสร็จสิ้นเดือนนี้', 'Completed Services This Month')}</span>
                  <strong><AnimatedNumber value={monthCompletedBookings.length} /></strong>
                </div>
              </div>
              <h3>{tr('ภาพรวมจำนวนบริการที่เสร็จสิ้น', 'Completed Service Activity')}</h3>
              <div className="motion-service-bars" aria-label={tr('กราฟแท่งจำนวนบริการที่เสร็จสิ้น', 'Completed services bar chart')}>
                {completedServicePerformance.slice(0, 8).map((item, index) => {
                  const maxCount = Math.max(1, ...completedServicePerformance.map((entry) => entry.count))
                  return <div className="motion-service-bar-row" key={`${item.service}-${item.barber}-bar`}>
                    <span>{item.service} · {item.barber}</span>
                    <div className="motion-service-bar-track"><i className="motion-bar" style={{ width: `${(item.count / maxCount) * 100}%`, animationDelay: `${index * 70}ms` }} /></div>
                    <b>{item.count}</b>
                  </div>
                })}
                {!completedServicePerformance.length && <p className="booking-note">{tr('กราฟจะแสดงเมื่อมีรายการ Completed', 'The chart will appear when completed services are recorded.')}</p>}
              </div>
              <h3>{tr('บริการยอดนิยมแยกตามช่าง', 'Popular Services by Barber')}</h3>
              <div className="owner-table-wrap">
                <table className="owner-booking-table">
                  <thead><tr><th>{tr('บริการ', 'Service')}</th><th>{tr('ช่าง', 'Barber')}</th><th>{tr('จำนวนที่ให้บริการจริง', 'Completed')}</th><th>{tr('รายได้', 'Revenue')}</th></tr></thead>
                  <tbody>
                    {completedServicePerformance.map((item) => (
                      <tr key={`${item.service}-${item.barber}`}>
                        <td>{item.service}</td><td>{item.barber}</td><td>{item.count}</td><td>{money(item.revenue)}</td>
                      </tr>
                    ))}
                    {!completedServicePerformance.length && <tr><td colSpan={4}>{tr('ยังไม่มีรายการ Completed สำหรับรายงาน', 'No completed bookings available for reports yet.')}</td></tr>}
                  </tbody>
                </table>
              </div>
              <p className="booking-note">{tr('รายงานนี้นับเฉพาะคิว Completed และอ้างอิงรายการจองที่โหลดจากระบบ', 'Reports count Completed bookings only and use bookings currently loaded from the system.')}</p>
            </section>

              </>
            )}

            {activeStaffPage === 'customers' && (
              <section className="auth-card customer-management">
              <span id="owner-customers" className="gold-text">USER MANAGEMENT | CUSTOMERS</span>
              <h2>{tr('\u0e08\u0e31\u0e14\u0e01\u0e32\u0e23 User', 'User Management')}</h2>

              <p>
                {tr('\u0e25\u0e39\u0e01\u0e04\u0e49\u0e32\u0e17\u0e31\u0e49\u0e07\u0e2b\u0e21\u0e14', 'Total Customers')} {ownerCustomers.filter(item => (item.role || 'customer') === 'customer').length} {tr('\u0e04\u0e19', 'customers')}
              </p>

              <input
                type="search"
                placeholder={tr('ค้นหาชื่อหรือเบอร์โทรศัพท์...', 'Search name or phone number...')}
                value={customerSearch}
                onChange={(event) =>
                  setCustomerSearch(event.target.value)
                }
              />

              <div className="owner-table-wrap">
                <table className="owner-booking-table">
                  <thead>
                    <tr>
    <th>{tr('ชื่อลูกค้า', 'Customer Name')}</th>
    <th>{tr('เบอร์โทรศัพท์', 'Phone Number')}</th>
    <th>{tr('อีเมล', 'Email')}</th>
    <th>{tr('รายละเอียด', 'Details')}</th>
  </tr>
</thead>

                  <tbody>
                    {ownerCustomers
                      .filter((item) => {
                        if ((item.role || 'customer') !== 'customer') return false
                        const search = customerSearch.toLowerCase()
                        return (
                          (item.full_name || '').toLowerCase().includes(search) ||
                          (item.phone || '').includes(customerSearch)
                        )
                      })
                      .map((item) => (
                        <tr key={item.id}>
                          <td>{item.full_name || '-'}</td>
                          <td>{item.phone || '-'}</td>
                          <td>{item.email || '-'}</td>
                          <td>
                            <button
                              type="button"
                              className="refresh-button"
                              onClick={() => setSelectedCustomer(item)}
                            >
                              {tr('ดูข้อมูล', 'View Details')}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              {ownerCustomers.length === 0 && (
                <p className="booking-note">
                  {tr('ยังไม่พบข้อมูลลูกค้า', 'No customer information found.')}
                </p>
              )}

              <section className="customer-profile-section owner-barber-accounts" aria-labelledby="owner-barber-accounts-title">
                <div className="customer-profile-section-title">
                  <span id="owner-barber-accounts-title">{tr('บัญชีช่างตัดผม', 'BARBER ACCOUNTS')}</span>
                  <small>{tr('บัญชีที่เปลี่ยน Role เป็น Barber จะแสดงแยกในตารางนี้', 'Accounts assigned the Barber role are listed separately here.')}</small>
                </div>
                <p>{tr('บัญชีช่างทั้งหมด', 'Total Barber Accounts')} {ownerCustomers.filter(item => item.role === 'barber').length} {tr('บัญชี', 'accounts')}</p>
                <div className="owner-table-wrap">
                  <table className="owner-booking-table">
                    <thead><tr>
                      <th>{tr('ชื่อช่าง', 'Barber Name')}</th>
                      <th>{tr('เบอร์โทรศัพท์', 'Phone Number')}</th>
                      <th>{tr('อีเมล', 'Email')}</th>
                      <th>{tr('รายละเอียด', 'Details')}</th>
                    </tr></thead>
                    <tbody>
                      {ownerCustomers.filter(item => item.role === 'barber').filter(item => {
                        const search = customerSearch.toLowerCase()
                        return (item.full_name || '').toLowerCase().includes(search) || (item.phone || '').includes(customerSearch) || (item.email || '').toLowerCase().includes(search)
                      }).map(item => <tr key={item.id}>
                        <td>{item.full_name || '-'}</td>
                        <td>{item.phone || '-'}</td>
                        <td>{item.email || '-'}</td>
                        <td><button type="button" className="refresh-button" onClick={() => setSelectedCustomer(item)}>{tr('ดูข้อมูล', 'View Details')}</button></td>
                      </tr>)}
                      {!ownerCustomers.some(item => item.role === 'barber') && <tr><td colSpan={4}>{tr('ยังไม่มีบัญชีที่กำหนด Role เป็น Barber', 'No accounts have the Barber role yet.')}</td></tr>}
                    </tbody>
                  </table>
                </div>
              </section>
              {selectedCustomer && (
                <div className="customer-modal-backdrop" onMouseDown={(event) => {
                  if (event.target === event.currentTarget && !customerEditSaving) {
                    setEditingCustomerId('');
                    setSelectedCustomer(null);
                  }
                }}>
                  <section className="customer-profile-modal" role="dialog" aria-modal="true" aria-labelledby="customer-profile-title">
                    <button
                      type="button"
                      className="customer-profile-close"
                      aria-label="Close"
                      onClick={() => {
                        if (!customerEditSaving) {
                          setEditingCustomerId('');
                          setSelectedCustomer(null);
                        }
                      }}
                    >×</button>
                    {String(editingCustomerId) === String(selectedCustomer.id) ? (
                      <>
                        <div className="customer-profile-modal-heading">
                          <span className="gold-text">CUSTOMER PROFILE · EDIT</span>
                          <h3 id="customer-profile-title">{tr('แก้ไขข้อมูลลูกค้า', 'Edit Customer Details')}</h3>
                          <p>{tr('แก้ไขข้อมูลที่ต้องการ แล้วกดบันทึกเพื่ออัปเดตข้อมูลลูกค้า', 'Update the customer information and save your changes.')}</p>
                        </div>
                        {renderCustomerEditForm(selectedCustomer.id)}
                      </>
                    ) : (
                      <>
                        <div className="customer-profile-modal-heading">
                          <span className="gold-text">MICKEY BARBERSHOP · CUSTOMER PROFILE</span>
                          <h3 id="customer-profile-title">{tr('โปรไฟล์ลูกค้า', 'Customer Profile')}</h3>
                          <p>{tr('ภาพรวมข้อมูล ประวัติการใช้บริการ และยอดใช้จ่ายของลูกค้า', 'A complete overview of customer details, visits and spending.')}</p>
                        </div>
                        <div className="customer-profile-identity">
                          <div className="customer-profile-avatar">{(selectedCustomer.full_name || 'M').trim().charAt(0).toUpperCase()}</div>
                          <div><strong>{selectedCustomer.full_name || '-'}</strong><span>{tr('สมาชิก MICKEY BARBERSHOP', 'MICKEY BARBERSHOP CUSTOMER')}</span><small>{selectedCustomer.phone || '-'}</small></div>
                          {selectedCustomerCompleted.length >= 5 && <b className="customer-profile-loyalty">{tr('ลูกค้าประจำ', 'FREQUENT')}</b>}
                        </div>
                        <div className="customer-profile-stats">
                          <div><span>{tr('ใช้บริการแล้ว', 'TOTAL VISITS')}</span><strong>{selectedCustomerCompleted.length}</strong><small>{tr('ครั้ง', 'visits')}</small></div>
                          <div><span>{tr('ยอดใช้จ่ายสะสม', 'TOTAL SPENT')}</span><strong>{money(selectedCustomerSpend)}</strong><small>{tr('เฉพาะบริการที่ชำระเงินแล้ว', 'Paid completed services only')}</small></div>
                          <div><span>{tr('ใช้บริการล่าสุด', 'LAST VISIT')}</span><strong>{selectedCustomerLastVisit ? formatDateTime(selectedCustomerLastVisit.starts_at, language) : '-'}</strong><small>{tr('วันที่มาใช้บริการ', 'Most recent completed visit')}</small></div>
                        </div>
                        <div className="customer-profile-section">
                          <div className="customer-profile-section-title"><span>{tr('ข้อมูลลูกค้า', 'CUSTOMER INFORMATION')}</span><small>{tr('ข้อมูลติดต่อและบันทึกส่วนตัว', 'Contact details and personal notes')}</small></div>
                          <div className="customer-profile-fields">
                            <div className="customer-profile-field customer-profile-role-field">
                              <span>{tr('สิทธิ์บัญชี (ROLE)', 'ACCOUNT ROLE')}</span>
                              <strong className={`customer-role-badge role-${selectedCustomer.role || 'customer'}`}>{({ customer: 'CUSTOMER', barber: 'BARBER', owner: 'OWNER' })[selectedCustomer.role || 'customer']}</strong>
                              {isOwner && selectedCustomer.auth_user_id ? (
                                <div className="customer-role-controls">
                                  <select
                                    value={selectedCustomer.role || 'customer'}
                                    disabled={customerEditSaving}
                                    onChange={event => setSelectedCustomer(prev => ({ ...prev, role: event.target.value }))}
                                  >
                                    <option value="customer">Customer</option>
                                    <option value="barber">Barber</option>
                                    <option value="owner">Owner</option>
                                  </select>
                                  <button
                                    type="button"
                                    disabled={customerEditSaving || (selectedCustomer.role || 'customer') === (ownerCustomers.find(item => String(item.id) === String(selectedCustomer.id))?.role || 'customer')}
                                    onClick={() => {
                                      const originalRole = ownerCustomers.find(item => String(item.id) === String(selectedCustomer.id))?.role || 'customer'
                                      handleCustomerRoleChange({ ...selectedCustomer, role: originalRole }, selectedCustomer.role || 'customer')
                                    }}
                                  >{customerEditSaving ? tr('กำลังบันทึก...', 'Saving...') : tr('บันทึก Role', 'Save Role')}</button>
                                </div>
                              ) : (
                                <small>{selectedCustomer.auth_user_id ? tr('เปลี่ยนได้โดย Owner เท่านั้น', 'Only the Owner can change roles') : tr('บัญชีนี้ยังไม่ได้เชื่อมกับบัญชีเข้าสู่ระบบ', 'This customer is not linked to a login account')}</small>
                              )}
                            </div>
                            <div className="customer-profile-field"><span>{tr('ชื่อลูกค้า', 'CUSTOMER NAME')}</span><strong>{selectedCustomer.full_name || '-'}</strong></div>
                            <div className="customer-profile-field"><span>{tr('เบอร์โทรศัพท์', 'PHONE NUMBER')}</span><strong>{selectedCustomer.phone || '-'}</strong></div>
                            <div className="customer-profile-field"><span>{tr('อีเมล', 'EMAIL ADDRESS')}</span><strong>{selectedCustomer.email || '-'}</strong></div>
                            <div className="customer-profile-field"><span>{tr('บริการที่ใช้บ่อยที่สุด', 'MOST USED SERVICE')}</span><strong>{selectedCustomerServices}</strong></div>
                            <div className="customer-profile-field customer-profile-note"><span>{tr('บันทึกเพิ่มเติม / ความต้องการของลูกค้า', 'CUSTOMER NOTES & PREFERENCES')}</span><strong>{selectedCustomer.notes || tr('ยังไม่มีบันทึก', 'No notes yet')}</strong></div>
                          </div>
                        </div>
                        <div className="customer-profile-section">
                          <div className="customer-profile-section-title"><span>{tr('ประวัติการใช้บริการ', 'BOOKING HISTORY')}</span><small>{tr('แสดงรายการล่าสุด 8 รายการ', 'Latest 8 records')}</small></div>
                          {selectedCustomerBookings.length ? (
                            <div className="customer-profile-history">
                              {selectedCustomerBookings.slice().sort((a, b) => new Date(b.starts_at) - new Date(a.starts_at)).slice(0, 8).map((booking) => (
                                <div className="customer-profile-history-row" key={booking.id}>
                                  <div><strong>{booking.service_name_snapshot || '-'}</strong><small>{formatDateTime(booking.starts_at, language)} · {booking.barber?.full_name || '-'}</small></div>
                                  <div className="customer-profile-history-meta"><strong>{money(booking.price_thb_snapshot)}</strong><span className={`customer-profile-status status-${String(booking.status || '').toLowerCase().replace(/\\s+/g, '-')}`}>{statusLabel(booking.status, language)}</span></div>
                                </div>
                              ))}
                            </div>
                          ) : <p className="customer-profile-empty">{tr('ยังไม่มีประวัติการจอง', 'No booking history yet.')}</p>}
                        </div>
                        <div className="customer-profile-actions">
                          <button type="button" className="customer-profile-edit" onClick={() => startCustomerEdit(selectedCustomer)}>{tr('แก้ไขข้อมูลลูกค้า', 'Edit Customer Details')}</button>
                          <button type="button" className="customer-profile-cancel" onClick={() => setSelectedCustomer(null)}>{tr('ปิด', 'Close')}</button>
                        </div>
                      </>
                    )}
                  </section>
                </div>
              )}
              </section>
            )}
            {activeStaffPage === 'barbers' && (
              <section className="barber-admin-page">
                <div className="barber-admin-hero">
                  <div>
                    <span className="gold-text">THE MICKEY TEAM · MANAGEMENT</span>
                    <h2>{tr('จัดการทีมช่าง', 'Barber Management')}</h2>
                    <p>{tr('ภาพรวมทีมช่าง ตารางวันหยุด และการจัดการเวลาทำงาน', 'A refined overview of your team, recurring days off and working availability.')}</p>
                  </div>
                  <div className="barber-admin-total">
                    <span>{tr('ช่างที่ใช้งาน', 'ACTIVE BARBERS')}</span>
                    <strong>{barbers.length.toString().padStart(2, '0')}</strong>
                    <small>{tr('ทีม MICKEY BARBERSHOP', 'MICKEY BARBERSHOP TEAM')}</small>
                  </div>
                </div>

                <div className="barber-admin-section-head">
                  <div><span className="gold-text">OUR PROFESSIONALS</span><h3>{tr('รายชื่อทีมช่าง', 'The Barber Team')}</h3></div>
                  <span className="barber-admin-caption">{tr('จัดการวันหยุดรายบุคคล', 'INDIVIDUAL AVAILABILITY')}</span>
                </div>

                {barbers.length ? (
                  <div className="barber-admin-grid">
                    {barbers.map((barber, index) => {
                      const days = weeklyDaysOff
                        .filter(item => String(item.barber_id) === String(barber.id))
                        .map(item => Number(item.weekday))
                        .sort((a, b) => a - b);
                      const dayNames = language === 'en'
                        ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
                        : ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
                      const selected = String(selectedDayOffBarberId || barbers[0]?.id) === String(barber.id);
                      return (
                        <button
                          type="button"
                          className={`barber-admin-card ${selected ? 'selected' : ''}`}
                          key={barber.id}
                          onClick={() => setSelectedDayOffBarberId(String(barber.id))}
                        >
                          <span className="barber-admin-avatar">{(barber.full_name || 'M').trim().charAt(0).toUpperCase()}</span>
                          <span className="barber-admin-card-copy">
                            <strong>{barber.full_name}</strong>
                            <small>{tr('ช่างตัดผม', 'BARBER')} · {String(index + 1).padStart(2, '0')}</small>
                            <span className="barber-admin-days">
                              {days.length ? days.map(day => dayNames[day]).join(' · ') : tr('ไม่มีวันหยุดประจำ', 'No recurring day off')}
                            </span>
                          </span>
                          <span className="barber-admin-arrow">↗</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="barber-admin-empty"><strong>{tr('ยังไม่มีช่างในระบบ', 'No barbers found')}</strong><span>{tr('เพิ่มบัญชีช่างและกำหนด role เป็น barber ก่อน', 'Add a barber account and assign the barber role first.')}</span></div>
                )}

                <section className="barber-dayoff-panel">
                  <div className="barber-dayoff-panel-head">
                    <div><span className="gold-text">WEEKLY ROUTINE</span><h3>{tr('ตั้งค่าวันหยุดประจำสัปดาห์', 'Weekly Days Off')}</h3><p>{tr('เลือกช่างจากการ์ดด้านบน แล้วเปิดหรือปิดวันหยุดได้ทันที', 'Select a barber above, then toggle their recurring days off.')}</p></div>
                    <div className="barber-selected-name">{barbers.find(item => String(item.id) === String(selectedDayOffBarberId || barbers[0]?.id))?.full_name || '—'}</div>
                  </div>
                  <div className="barber-weekday-grid">
                    {[
                      tr('อาทิตย์', 'Sunday'), tr('จันทร์', 'Monday'), tr('อังคาร', 'Tuesday'),
                      tr('พุธ', 'Wednesday'), tr('พฤหัสบดี', 'Thursday'), tr('ศุกร์', 'Friday'), tr('เสาร์', 'Saturday'),
                    ].map((label, weekday) => {
                      const barberId = selectedDayOffBarberId || barbers[0]?.id || '';
                      const checked = weeklyDaysOff.some(item => String(item.barber_id) === String(barberId) && Number(item.weekday) === weekday);
                      return (
                        <label className={`barber-weekday-option ${checked ? 'is-off' : ''}`} key={weekday}>
                          <input type="checkbox" checked={checked} onChange={event => handleWeeklyDayOffChange(barberId, weekday, event.target.checked)} disabled={loading || !barbers.length} />
                          <span className="barber-weekday-check">{checked ? '✓' : '+'}</span>
                          <strong>{label}</strong>
                          <small>{checked ? tr('วันหยุด', 'DAY OFF') : tr('วันทำงาน', 'WORKING')}</small>
                        </label>
                      );
                    })}
                  </div>
                  <div className="barber-dayoff-footnote"><span>✦</span>{tr('วันหยุดประจำจะแสดงเป็น CLOSED ในตารางจองของลูกค้าโดยอัตโนมัติ', 'Recurring days off automatically appear as CLOSED in the customer booking schedule.')}</div>
                </section>
              </section>
            )}
            {activeStaffPage === 'settings' && (
              <section className="auth-card">
                <span className="gold-text">SHOP SETTINGS</span>
                <h2>{tr('ตั้งค่าร้าน', 'Shop Settings')}</h2>
                <p>{tr('กำหนดวันปิดประจำสัปดาห์ของร้าน วันดังกล่าวจะปิดรับจองลูกค้าทุกช่างโดยอัตโนมัติ', 'Choose recurring weekly shop-closure days. The shop will be unavailable for all barbers on these days.')}</p>
                <div className="barber-weekday-grid shop-closed-weekday-grid">
                  {[
                    tr('อาทิตย์', 'Sunday'), tr('จันทร์', 'Monday'), tr('อังคาร', 'Tuesday'),
                    tr('พุธ', 'Wednesday'), tr('พฤหัสบดี', 'Thursday'), tr('ศุกร์', 'Friday'), tr('เสาร์', 'Saturday'),
                  ].map((label, weekday) => {
                    const checked = shopClosedDays.includes(weekday)
                    return (
                      <label className={`barber-weekday-option ${checked ? 'is-off' : ''}`} key={weekday}>
                        <input type="checkbox" checked={checked} disabled={loading} onChange={event => handleShopClosedDayChange(weekday, event.target.checked)} />
                        <span className="barber-weekday-check">{checked ? '✓' : '+'}</span>
                        <strong>{label}</strong>
                        <small>{checked ? tr('ร้านปิด', 'SHOP CLOSED') : tr('เปิดทำการ', 'OPEN')}</small>
                      </label>
                    )
                  })}
                </div>
                <div className="barber-dayoff-footnote"><span>!</span>{tr('วันปิดร้านจะแสดงเป็น CLOSED ในตารางจองคิวของลูกค้า และปิดทุกช่างในวันนั้น', 'Shop closure days appear as CLOSED in customer booking and close every barber for that day.')}</div>
              </section>
            )}
            </>
          )}

        {user && isBarber && route === '/barber' && (
          <>
            {activeStaffPage === 'overview' && (
              <section className="hero">
              <span className="gold-text">MICKEY BARBERSHOP · BARBER</span>
              <h2>{tr('ตารางงานช่าง', 'Barber Dashboard')}</h2>
              <p>{staffProfile?.full_name || user.email}</p>

              </section>
            )}

           {activeStaffPage === 'schedule' && (
  <section id="staff-schedule" className="auth-card staff-schedule-section">
    <span className="gold-text">SHOP & BARBER DAILY SCHEDULE</span>

    <div className="staff-schedule-heading">
      <div>
        <h2>{tr('ตารางคิวช่างและคิวร้าน', 'Shop & Barber Schedule')}</h2>
        <p>{tr('รวมคิวทุกคนไว้หน้าเดียว โดยแถวเป็นเวลาและคอลัมน์เป็นช่าง', 'All barbers in one view: time rows and barber columns.')}</p>
      </div>

      <label>
        {tr('วันที่', 'Date')}
        <input
          type="date"
          value={scheduleDate}
          onChange={(event) => setScheduleDate(event.target.value)}
        />
      </label>
    </div>

    <div className="customer-schedule-scroll">
      <table className="staff-schedule-table schedule-time-grid">
                  <thead>
                    <tr>
                      <th>{tr('เวลา', 'Time')}</th>
                      {barbers.map((barber) => <th key={barber.id}><div className="customer-barber-heading">{barber.avatar_url ? <img src={barber.avatar_url} alt="" loading="lazy" /> : <span className="customer-barber-avatar-fallback">{(barber.full_name || 'B').trim().charAt(0).toUpperCase()}</span>}<span>{barber.full_name}</span></div></th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {scheduleHours.map((hour) => (
                      <tr key={hour}>
                        <th>{String(hour).padStart(2, '0')}:00</th>
                        {barbers.map((barber) => (
                          <td key={barber.id}>{renderStaffScheduleCell(barber, hour)}</td>
                        ))}
                      </tr>
                    ))}
                    {!barbers.length && <tr><td colSpan={1}>{tr('ไม่พบรายชื่อช่าง', 'No barbers found.')}</td></tr>}
                  </tbody>
                </table>
    </div>
  </section>
)}

            {activeStaffPage === 'stock' && <StockPage tr={tr} />}
            {activeStaffPage === 'account' && (
              <section id="barber-account" className="auth-card staff-account-section">
                <span className="gold-text">FADE BARBER STUDIO · ACCOUNT</span>
                <h2>{tr('แก้ไขบัญชีของฉัน', 'Edit My Account')}</h2>
                <p className="staff-account-description">{tr('จัดการข้อมูลส่วนตัวของบัญชีช่าง', 'Manage your personal barber account details.')}</p>
                <form className="staff-account-card" onSubmit={saveBarberAccountDetails}>
                  <div className="staff-avatar-editor">
  <div className="staff-account-avatar">{staffProfile?.avatar_url ? <img src={staffProfile.avatar_url} alt={tr('รูปโปรไฟล์ช่าง', 'Barber profile avatar')} /> : <span>{(staffProfile?.full_name || 'B').trim().charAt(0).toUpperCase()}</span>}</div>
  <div className="staff-avatar-controls">
    <label className="staff-avatar-upload-button" htmlFor={'barber-avatar-' + avatarFileInputKey}>{avatarUploading ? tr('กำลังอัปโหลด...', 'Uploading...') : tr('เปลี่ยนรูปโปรไฟล์', 'Change Profile Photo')}</label>
    <input key={avatarFileInputKey} id={'barber-avatar-' + avatarFileInputKey} className="staff-avatar-file-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleBarberAvatarUpload} disabled={avatarUploading} />
    <small>{tr('JPG, PNG \u0e2b\u0e23\u0e37\u0e2d WebP - \u0e44\u0e21\u0e48\u0e40\u0e01\u0e34\u0e19 5 MB - \u0e1b\u0e23\u0e31\u0e1a\u0e02\u0e19\u0e32\u0e14\u0e2d\u0e31\u0e15\u0e42\u0e19\u0e21\u0e31\u0e15\u0e34', 'JPG, PNG or WebP - Up to 5 MB - Automatically optimized')}</small>
    {staffProfile?.avatar_url && <button type="button" className="staff-avatar-remove-button" onClick={removeBarberAvatar} disabled={avatarUploading}>{tr('\u0e19\u0e33\u0e23\u0e39\u0e1b\u0e2d\u0e2d\u0e01', 'Remove photo')}</button>}
  </div>
</div>
                  <label>{tr('ชื่อ-นามสกุล', 'Full Name')}
                    <input value={barberAccountName} onChange={(event) => setBarberAccountName(event.target.value)} disabled={barberAccountSaving} required maxLength={120} />
                  </label>
                  <label>{tr('เบอร์โทรศัพท์', 'Phone Number')}
                    <input type="tel" value={barberAccountPhone} onChange={(event) => setBarberAccountPhone(event.target.value)} disabled={barberAccountSaving} required minLength={9} maxLength={20} />
                  </label>
                  <label>{tr('อีเมล', 'Email Address')}
                    <input type="email" value={user.email || ''} disabled readOnly />
                  </label>
                  <div className="staff-modal-actions">
                    <button type="submit" disabled={barberAccountSaving}>{barberAccountSaving ? tr('กำลังบันทึก...', 'Saving...') : tr('บันทึกการเปลี่ยนแปลง', 'Save Changes')}</button>
                    <button type="button" className="secondary" disabled={barberAccountSaving} onClick={startBarberAccountEdit}>{tr('คืนค่าข้อมูล', 'Reset')}</button>
                  </div>
                </form>
              </section>
            )}
          </>
        )}

        {user && !isOwner && route === '/booking' && !customer && (
          <section className="auth-card">
            <span className="gold-text">FADE MEMBER</span>
            <h2>Complete Your Membership Profile</h2>
            <p className="auth-description">
              Please provide your name and phone number to continue.
            </p>

            <form onSubmit={handleCompleteProfile}>
              <label>{tr('ชื่อ-นามสกุล', 'Full Name')}</label>
              <input
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                required
              />
              <label>Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                required
              />
              <label>Email Address</label>
              <input value={user.email || ''} disabled />
              <button type="submit" disabled={loading}>
                {loading ? 'Saving...' : 'Save Profile'}
              </button>
            </form>

            <button className="text-button" onClick={handleLogout}>
              Sign Out
            </button>
          </section>
        )}

        {user && !isOwner && route === '/booking' && customer && (
          <>
            <button type="button" className="mobile-sidebar-toggle customer-mobile-sidebar-toggle" aria-label="Open navigation menu" aria-controls="customer-navigation" aria-expanded={mobileCustomerNavOpen} onClick={() => setMobileCustomerNavOpen(open => !open)}>
              <span className="hamburger-lines" aria-hidden="true"><i /><i /><i /></span>
            </button>
            {mobileCustomerNavOpen && <button type="button" className="staff-sidebar-backdrop customer-sidebar-backdrop" aria-label="Close navigation menu" onClick={() => setMobileCustomerNavOpen(false)} />}
            <aside id="customer-navigation" className={`customer-main-nav booking-customer-nav ${mobileCustomerNavOpen ? 'is-open' : ''}`} aria-label={tr('\u0e40\u0e21\u0e19\u0e39\u0e2b\u0e25\u0e31\u0e01', 'Main navigation')} onClick={(event) => { if (event.target.closest('button')) setMobileCustomerNavOpen(false) }}>
              <button className={route === '/booking' ? 'active' : ''} onClick={() => navigate('/booking')}>{tr('\u0e08\u0e2d\u0e07\u0e04\u0e34\u0e27', 'Book Appointment')}</button>
              <button className={route === '/products' ? 'active' : ''} onClick={() => navigate('/products')}>{tr('\u0e2a\u0e34\u0e19\u0e04\u0e49\u0e32', 'Products')}</button>
              <button className={route === '/cart' ? 'active' : ''} onClick={() => navigate('/cart')}>{tr('\u0e15\u0e30\u0e01\u0e23\u0e49\u0e32\u0e2a\u0e34\u0e19\u0e04\u0e49\u0e32', 'Shopping Cart')}</button>
              <button className={route === '/account' ? 'active' : ''} onClick={() => navigate('/account')}>{tr('จัดการบัญชี', 'Account Management')}</button>
              <button className="customer-sidebar-logout" onClick={() => setShowLogoutConfirm(true)}>{tr('\u0e2d\u0e2d\u0e01\u0e08\u0e32\u0e01\u0e23\u0e30\u0e1a\u0e1a', 'Sign Out')}</button>
            </aside><section className="auth-card customer-schedule-card unified-booking-card">
              <span className="gold-text">FADE BARBER STUDIO · BOOKING</span>
              <h2>{tr('เลือกบริการและจองคิว', 'Choose Service & Book')}</h2>
              <p className="auth-description">
                {tr(
                  'เลือกวันที่ก่อน แล้วดูตารางเวลาของช่างทุกคนและกด OPEN เพื่อเริ่มจอง',
                  'Choose a date, view every barber’s schedule, and tap OPEN to start booking.'
                )}
              </p>

              <div className="customer-date-first">
                <label>
                  {tr('เลือกวันที่ต้องการจอง', 'Choose Booking Date')}
                  <input
                    type="date"
                    value={selectedDate}
                    min={today}
                    max={maxBookingDate}
                    onChange={(event) => {
                      setAvailabilityLoading(true)
                      setPublicAvailability([])
                      setSelectedDate(event.target.value)
                      setSelectedTime('')
                      setDismissedBookingDurationNotice(false)
                      setShowBookingModal(false)
                    }}
                    required
                  />
                </label>
                <div className="unified-schedule-heading">
                  <div>
                    <h3>{tr('ตารางเวลาของช่างทุกคน', 'All Barbers Schedule')}</h3>
                    <p>{tr('เลือกวันที่ แล้วกด OPEN ในคอลัมน์ช่างและเวลาที่ต้องการ จากนั้นเลือกบริการ', 'Choose a date, then tap OPEN in the selected barber’s column and time to choose a service.')}</p>
                  </div>
                </div>
                <div className="schedule-legend">
                  <span><i className="legend-open" />OPEN</span>
                  <span><i className="legend-busy" />{tr('ไม่ว่าง', 'Unavailable')}</span>
                  <span><i className="legend-closed" />{tr('ปิด', 'Closed')}</span>
                </div>
                {isSelectedDateShopClosed && <p className="schedule-error">{tr('ร้านปิดให้บริการในวันนี้ ไม่สามารถจองคิวได้', 'The shop is closed on this day. Bookings are unavailable.')}</p>}
                {availabilityError && <p className="schedule-error">{availabilityError}</p>}
                <div className="customer-schedule-scroll">
                  <table className="customer-schedule-table schedule-time-grid">
                    <thead>
                      <tr>
                        <th>{tr('เวลา', 'Time')}</th>
                        {barbers.map((barber) => <th key={barber.id}><div className="customer-barber-heading">{barber.avatar_url ? <img src={barber.avatar_url} alt="" loading="lazy" /> : <span className="customer-barber-avatar-fallback">{(barber.full_name || 'B').trim().charAt(0).toUpperCase()}</span>}<span>{barber.full_name}</span></div></th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {scheduleHours.map((hour) => (
                        <tr key={hour}>
                          <th>{String(hour).padStart(2, '0')}:00</th>
                          {barbers.map((barber) => {
                            const time = String(hour).padStart(2, '0') + ':00'
                            const open = isCustomerSlotAvailable(barber.id, hour)
                            const slotStart = new Date(selectedDate + 'T' + time + ':00+07:00')
                            const slotEnd = new Date(slotStart.getTime() + 60 * 60 * 1000)
                            const isPast = slotStart <= new Date()
                            const hasBooking = publicAvailability.some((item) => item.barber_id === barber.id && slotStart < new Date(item.ends_at) && slotEnd > new Date(item.starts_at))
                            const slotLabel = isSelectedDateShopClosed || (isPast && !hasBooking) ? 'CLOSED' : open && !isPast ? 'OPEN' : 'UNAVAILABLE'
                            return (
                              <td key={barber.id}>
                                <button
                                  type="button"
                                  className={"schedule-slot " + (hasBooking ? "is-booked" : open ? "is-open" : "is-busy")}
                                  disabled={!open || availabilityLoading || isPast}
                                  onClick={() => {
                                    setSelectedTime(time)
                                    setSelectedService('')
                                    setSelectedBarber(barber.id)
                                    setDismissedBookingDurationNotice(false)
                                    setMessage('')
                                    setShowBookingModal(true)
                                  }}
                                  aria-label={barber.full_name + ' ' + time + ' ' + slotLabel}
                                >
                                  {slotLabel}
                                </button>
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                      {!barbers.length && <tr><td colSpan={1}>{tr('ไม่พบรายชื่อช่างที่เปิดใช้งาน', 'No active barbers found.')}</td></tr>}
                    </tbody>
                  </table>
                </div>
                <div className="schedule-refresh-footer">
                  <button type="button" className="schedule-refresh-button" onClick={loadPublicAvailability} disabled={availabilityLoading}>
                    {availabilityLoading ? tr('กำลังโหลด...', 'Loading...') : tr('รีเฟรช', 'Refresh')}
                  </button>
                </div>
              </div>

              {showBookingModal && (
                <div className="booking-modal-backdrop" role="presentation" onMouseDown={(event) => {
                  if (event.target === event.currentTarget) setShowBookingModal(false)
                }}>
                  <section className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-modal-title">
                    <button type="button" className="booking-modal-close" onClick={() => setShowBookingModal(false)} aria-label={tr('ปิด', 'Close')}>×</button>
                    <span className="gold-text">BOOK YOUR APPOINTMENT</span>
                    <h3 id="booking-modal-title">{tr('รายละเอียดการจอง', 'Booking Details')}</h3>
                    <p className="booking-modal-time">{selectedDate} · {selectedTime}</p>
                    <form onSubmit={handleBooking}>
                      <label>
                        {tr('เลือกบริการ', 'Choose Service')}
                        <select value={selectedService} onChange={(event) => { setSelectedService(event.target.value); setDismissedBookingDurationNotice(false) }} required>
                          <option value="">{tr('-- เลือกบริการ --', '-- Select Service --')}</option>
                          {services.map((service) => (
                            <option key={service.id} value={service.id}>
                              {service.name} — {money(service.price_thb)} ({service.duration_minutes} {tr('นาที', 'min')})
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        {tr('เลือกช่าง', 'Choose Barber')}
                        <div className="customer-barber-picker">
                          <button type="button" className={"customer-barber-option customer-any-barber " + (!selectedBarber ? "is-selected" : "")} onClick={() => { setSelectedBarber(''); setDismissedBookingDurationNotice(false) }}><span className="customer-barber-avatar-fallback">{"\u2726"}</span><span>{tr('\u0e0a\u0e48\u0e32\u0e07\u0e04\u0e19\u0e44\u0e2b\u0e19\u0e01\u0e47\u0e44\u0e14\u0e49', 'Any Barber')}</span><small>{tr('\u0e43\u0e2b\u0e49\u0e23\u0e30\u0e1a\u0e1a\u0e08\u0e31\u0e14\u0e2a\u0e23\u0e23\u0e0a\u0e48\u0e32\u0e07', 'Auto-assign')}</small></button>
                          {barbers.map((barber) => <button type="button" key={barber.id} className={"customer-barber-option " + (String(selectedBarber) === String(barber.id) ? "is-selected" : "")} onClick={() => { setSelectedBarber(barber.id); setDismissedBookingDurationNotice(false) }}>{barber.avatar_url ? <img src={barber.avatar_url} alt={barber.full_name} loading="lazy" /> : <span className="customer-barber-avatar-fallback">{(barber.full_name || 'B').trim().charAt(0).toUpperCase()}</span>}<span>{barber.full_name}</span></button>)}
                        </div>
                      </label>
                      {chosenService && (
                        <div className="unified-service-summary">
                          <span>{chosenService.name}</span>
                          <span>{money(chosenService.price_thb)}</span>
                          <span>{chosenService.duration_minutes} {tr('นาที', 'min')}</span>
                        </div>
                      )}
                      {isSelectedDurationWindowUnavailable && !availabilityLoading && !availabilityError && !dismissedBookingDurationNotice && (
                        <div className="booking-duration-notice" role="alert">
                          <strong>{tr('ช่วงเวลานี้ไม่เพียงพอสำหรับบริการ Full Service', 'Not enough time for Full Service')}</strong>
                          <p>{tr('บริการนี้ต้องใช้เวลา 2 ชั่วโมงต่อเนื่อง แต่ช่วงเวลาที่เลือกไม่มีเวลาว่างต่อเนื่องครบ 2 ชั่วโมงก่อนคิวถัดไปหรือเวลาปิดร้าน 20:00 น. กรุณาเลือกเวลาเริ่มต้นที่เร็วกว่านี้', 'This service requires two consecutive hours, but there is not a continuous two-hour opening before the next booking or the 20:00 shop closing time. Please choose an earlier time.')}</p>
                          <div className="booking-duration-notice-actions">
                            <button type="button" className="booking-duration-dismiss" onClick={() => setDismissedBookingDurationNotice(true)}>{tr('ปิดข้อความ', 'Close message')}</button>
                            <button type="button" className="booking-duration-rebook" onClick={() => { setSelectedTime(''); setSelectedService(''); setDismissedBookingDurationNotice(false); setShowBookingModal(false); setMessage('') }}>{tr('จองใหม่อีกครั้ง', 'Book another time')}</button>
                          </div>
                        </div>
                      )}
                      {selectedService && selectedBarber && !isSelectedDurationWindowUnavailable && !isCustomerSlotAvailable(selectedBarber, Number(selectedTime.slice(0, 2))) && (
                        <p className="schedule-error">{tr('ช่างคนนี้ไม่ว่างในช่วงเวลานี้ กรุณาเลือกช่างคนอื่นหรือ Any Barber', 'This barber is unavailable for this time. Choose another barber or Any Barber.')}</p>
                      )}
                      <div className="booking-modal-actions">
                        <button type="button" className="text-button" onClick={() => setShowBookingModal(false)}>{tr('กลับไปดูตาราง', 'Back to Schedule')}</button>
                        <button type="submit" disabled={loading || !selectedService || !selectedTime || !availableTimes.includes(selectedTime) || (selectedBarber && !isCustomerSlotAvailable(selectedBarber, Number(selectedTime.slice(0, 2))))}>
                          {loading ? tr('กำลังจอง...', 'Booking...') : tr('ยืนยันการจอง', 'Confirm Booking')}
                        </button>
                      </div>
                    </form>
                  </section>
                </div>
              )}

              {bookingResult && (
                <div className="booking-success">
                  <h3>{tr('จองคิวสำเร็จ!', 'Booking Successful!')}</h3>
                  <p>{tr('เวลา:', 'Time:')} {formatDateTime(bookingResult.starts_at, language)}</p>
                  <p>{tr('ระบบจัดการคำขอจองเรียบร้อยแล้ว', 'Your booking has been processed successfully.')}</p>
                </div>
              )}
            </section>

            <section className="auth-card booking-history customer-booking-history">
              <span className="gold-text">MY BOOKINGS</span>
              <h2>{tr('ประวัติการจอง', 'Booking History')}</h2>
              <button
                type="button"
                className="refresh-button"
                onClick={loadBookings}
                disabled={loading}
              >
                {tr('รีเฟรชรายการ', 'Refresh Bookings')}
              </button>

              {bookings.length === 0 && (
               <p className="booking-note">
  {tr('ยังไม่มีประวัติการจอง', 'No booking history yet.')}
</p>
              )}

             {bookings.length > 0 && (
  <div className="customer-history-wrap">
    <table className="customer-history-table">
    <thead>
      <tr>
       <th>{tr('วันที่', 'Date')}</th>
<th>{tr('เวลา', 'Time')}</th>
<th>{tr('บริการ', 'Service')}</th>
<th>{tr('ช่าง', 'Barber')}</th>
<th>{tr('ราคา', 'Price')}</th>
<th>{tr('สถานะ', 'Status')}</th>
      </tr>
    </thead>

    <tbody>
      {bookings.map((booking) => (
        <tr key={booking.id}>
          <td>
            {new Date(booking.starts_at).toLocaleDateString(language === 'th' ? 'th-TH' : 'en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              timeZone: 'Asia/Bangkok'
            })}
          </td>

          <td>
            {new Date(booking.starts_at).toLocaleTimeString(language === 'th' ? 'th-TH' : 'en-GB', {
              hour: '2-digit',
              minute: '2-digit',
              timeZone: 'Asia/Bangkok'
            })}
          </td>

          <td>{booking.service_name_snapshot || tr('บริการ', 'Service')}</td>
          <td>{booking.barber?.full_name || '-'}</td>
          <td>{money(booking.price_thb_snapshot)}</td>

          <td>
            <span className="customer-status">
              {statusLabel(booking.status, language)}
            </span>
            {['Pending', 'Confirmed'].includes(booking.status) &&
              new Date(booking.starts_at).getTime() > Date.now() &&
              (
                new Date(booking.starts_at).getTime() >= Date.now() + 2 * 60 * 60 * 1000 ||
                (booking.created_at && new Date(booking.created_at).getTime() >= Date.now() - 10 * 60 * 1000)
              ) && (
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => handleCancelBooking(booking.id)}
                  disabled={loading}
                >
                  {loading ? tr('กำลังดำเนินการ...', 'Processing...') : tr('ยกเลิกคิว', 'Cancel Booking')}
                </button>
              )}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
)}

          </section>
          </>
        )}

        {user && !isOwner && route === '/account' && customer && (
          <>
            <button type="button" className="mobile-sidebar-toggle customer-mobile-sidebar-toggle" aria-label="Open navigation menu" aria-controls="customer-navigation" aria-expanded={mobileCustomerNavOpen} onClick={() => setMobileCustomerNavOpen(open => !open)}>
              <span className="hamburger-lines" aria-hidden="true"><i /><i /><i /></span>
            </button>
            {mobileCustomerNavOpen && <button type="button" className="staff-sidebar-backdrop customer-sidebar-backdrop" aria-label="Close navigation menu" onClick={() => setMobileCustomerNavOpen(false)} />}
            <aside id="customer-navigation" className={`customer-main-nav booking-customer-nav ${mobileCustomerNavOpen ? 'is-open' : ''}`} aria-label={tr('\u0e40\u0e21\u0e19\u0e39\u0e2b\u0e25\u0e31\u0e01', 'Main navigation')} onClick={(event) => { if (event.target.closest('button')) setMobileCustomerNavOpen(false) }}>
              <button onClick={() => navigate('/booking')}>{tr('จองคิว', 'Book Appointment')}</button>
              <button onClick={() => navigate('/products')}>{tr('สินค้า', 'Products')}</button>
              <button onClick={() => navigate('/cart')}>{tr('ตะกร้าสินค้า', 'Shopping Cart')}</button>
              <button className="active" onClick={() => navigate('/account')}>{tr('จัดการบัญชี', 'Account Management')}</button>
              <button className="customer-sidebar-logout" onClick={() => setShowLogoutConfirm(true)}>{tr('ออกจากระบบ', 'Sign Out')}</button>

            </aside>
            <section className="hero customer-account-dashboard">
              <span className="gold-text">FADE MEMBER · ACCOUNT</span>
              <h2>{tr("จัดการบัญชี", 'Account Management')}</h2>
              <p>{tr("ยินดีต้อนรับ", 'Welcome')}, {customer.full_name}</p>
              {!accountEditing ? (
                <>
                  <div className="customer-account-details">
                    <p><b>{tr("ชื่อ-นามสกุล", 'Full Name')}:</b> {customer.full_name || '-'}</p>
                    <p><b>{tr("เบอร์โทรศัพท์", 'Phone')}:</b> {customer.phone || '-'}</p>
                    <p><b>{tr("อีเมล", 'Email')}:</b> {customer.email || user.email}</p>
                  </div>
                  <button type="button" onClick={startAccountEdit}>{tr("แก้ไขข้อมูลส่วนตัว", 'Edit Personal Information')}</button>
                </>
              ) : (
                <form className="customer-account-details" onSubmit={saveAccountDetails}>
                  <label>{tr("ชื่อ-นามสกุล", 'Full Name')}
                    <input value={accountEditName} onChange={(event) => setAccountEditName(event.target.value)} disabled={accountSaving} required />
                  </label>
                  <label>{tr("เบอร์โทรศัพท์", 'Phone Number')}
                    <input type="tel" value={accountEditPhone} onChange={(event) => setAccountEditPhone(event.target.value)} disabled={accountSaving} required />
                  </label>
                  <p><b>{tr("อีเมล", 'Email')}:</b> {customer.email || user.email}</p>
                  <div className="staff-modal-actions">
                    <button type="submit" disabled={accountSaving}>{accountSaving ? tr("กำลังบันทึก...", 'Saving...') : tr("บันทึกการเปลี่ยนแปลง", 'Save Changes')}</button>
                    <button type="button" className="secondary" onClick={() => setAccountEditing(false)} disabled={accountSaving}>{tr("ยกเลิก", 'Cancel')}</button>
                  </div>
                </form>
              )}
              <p>{tr("คุณเข้าสู่ระบบเรียบร้อยแล้ว", 'You are signed in.')}</p>
            </section>
          </>
        )}
        {user && !isOwner && customer && ['/products', '/cart'].includes(route) && <CustomerShopPage tr={tr} navigate={navigate} route={route} onLogout={() => setShowLogoutConfirm(true)} />}

        {isStaffDashboard && selectedScheduleAction && (
          <div className="staff-booking-overlay schedule-action-overlay" onClick={(event) => { if (event.target === event.currentTarget) setSelectedScheduleAction(null) }}>
            <section className="staff-booking-modal schedule-action-modal" role="dialog" aria-modal="true" aria-label="Manage time slot">
              <button className="staff-modal-close schedule-action-close" type="button" aria-label="Close" onClick={() => setSelectedScheduleAction(null)}>{'\u00D7'}</button>
              <span className="gold-text">SCHEDULE ACTIONS</span>
              <h2>{selectedScheduleAction.barber.full_name}</h2>
              <p className="schedule-action-time">{scheduleDate}{' ? '}{String(selectedScheduleAction.hour).padStart(2, '0')}:00</p>
              <div className="schedule-action-buttons">
                <button type="button" className="schedule-action-add" disabled={loading || selectedScheduleAction.blocked || scheduleDate !== bangkokDate()} onClick={() => { setOwnerWalkInBarber(selectedScheduleAction.barber.id); setOwnerWalkInTime(String(selectedScheduleAction.hour).padStart(2, '0') + ':00'); setShowOwnerAddBooking(true); setSelectedScheduleAction(null); setMessage('') }}>Add Walk-in Booking</button>
                <button type="button" className="schedule-action-block" disabled={loading} onClick={async () => { await handleToggleScheduleBlock(selectedScheduleAction.barber.id, selectedScheduleAction.hour); setSelectedScheduleAction(null) }}>{selectedScheduleAction.blocked ? 'Unblock this time' : 'Block this time'}</button>
              </div>
            </section>
          </div>
        )}

        {isStaffDashboard && showOwnerAddBooking && (
          <div className="staff-booking-overlay" onClick={(event) => { if (event.target === event.currentTarget && !ownerWalkInSaving) { setShowOwnerAddBooking(false); setShowWalkInServiceOptions(false) } }}>
            <section className="staff-booking-modal owner-walkin-modal" role="dialog" aria-modal="true" aria-label={tr('Add Walk-in Booking', 'Add Walk-in Booking')}>
              <button className="staff-modal-close" type="button" onClick={() => { setShowOwnerAddBooking(false); setShowWalkInServiceOptions(false) }} disabled={ownerWalkInSaving} aria-label={tr('Close', 'Close')}>{'\u00D7'}</button>
              <span className="gold-text">{isOwner ? 'OWNER' : 'BARBER'} {'\u00B7'} WALK-IN BOOKING</span>
              <h2>{tr('Add Walk-in Booking', 'Add Walk-in Booking')}</h2>
              <form id="owner-add-booking-form" className="customer-edit-form owner-add-booking-form" onSubmit={handleOwnerAddWalkInBooking}>
                <label>{tr('Customer name', 'Customer name')}<input value={ownerWalkInName} onChange={event => setOwnerWalkInName(event.target.value)} placeholder={tr('Enter customer name', 'Enter customer name')} required maxLength={120} disabled={ownerWalkInSaving} /></label>
                <label>{tr('Phone number', 'Phone number')}<input type="tel" value={ownerWalkInPhone} onChange={event => setOwnerWalkInPhone(event.target.value)} placeholder="08XXXXXXXX" required minLength={9} maxLength={20} disabled={ownerWalkInSaving} /></label>
                <label>{tr('Email (optional)', 'Email (optional)')}<input type="email" value={ownerWalkInEmail} onChange={event => setOwnerWalkInEmail(event.target.value)} placeholder="customer@email.com" disabled={ownerWalkInSaving} /></label>
                <label className="walkin-service-field">{tr('Service', 'Service')}
                  <div className="walkin-service-picker">
                    <button type="button" className="walkin-service-trigger" aria-haspopup="listbox" aria-expanded={showWalkInServiceOptions} disabled={ownerWalkInSaving || !services.length} onClick={() => setShowWalkInServiceOptions(value => !value)}>
                      <span className="walkin-service-trigger-copy">
                        <strong>{services.find(service => String(service.id) === String(ownerWalkInService))?.name || tr('Choose service', 'Choose service')}</strong>
                        <small>{services.find(service => String(service.id) === String(ownerWalkInService)) ? money(services.find(service => String(service.id) === String(ownerWalkInService)).price_thb) + ' - ' + services.find(service => String(service.id) === String(ownerWalkInService)).duration_minutes + ' min' : tr('Select a service to continue', 'Select a service to continue')}</small>
                      </span>
                      <span className={'walkin-service-chevron' + (showWalkInServiceOptions ? ' is-open' : '')} aria-hidden="true"></span>
                    </button>
                    {showWalkInServiceOptions && <div className="walkin-service-options" role="listbox" aria-label={tr('Available services', 'Available services')}>
                      {services.map(service => <button type="button" role="option" aria-selected={String(service.id) === String(ownerWalkInService)} className={'walkin-service-option' + (String(service.id) === String(ownerWalkInService) ? ' is-selected' : '')} key={service.id} onClick={() => { setOwnerWalkInService(service.id); setOwnerWalkInTime(''); setShowWalkInServiceOptions(false) }}>
                        <span><strong>{service.name}</strong><small>{service.duration_minutes} min</small></span>
                        <b>{money(service.price_thb)}</b>
                      </button>)}
                    </div>}
                  </div>
                </label>
                <label>{tr('Barber', 'Barber')}<select value={ownerWalkInBarber} onChange={event => setOwnerWalkInBarber(event.target.value)} required disabled={ownerWalkInSaving}><option value="">{tr('Select barber', 'Select barber')}</option>{barbers.map(barber => <option key={barber.id} value={barber.id}>{barber.full_name}</option>)}</select></label>
                <label>{tr("Today's start time", "Today's start time")}<select value={ownerWalkInTime} onChange={event => setOwnerWalkInTime(event.target.value)} required disabled={ownerWalkInSaving || !ownerWalkInService}><option value="">{tr('Select time', 'Select time')}</option>{Array.from({ length: 20 }, (_, index) => { const minutes=10*60+index*30; const hour=Math.floor(minutes/60); const minute=minutes%60; const time=('0'+hour).slice(-2)+':'+('0'+minute).slice(-2); const service=services.find(item=>String(item.id)===String(ownerWalkInService)); const finish=minutes+Number(service?.duration_minutes||60); const startDate=new Date(bangkokDate()+'T'+time+':00+07:00'); const allowed=finish<=20*60&&startDate.getTime()>=Date.now()-30*60*1000; return allowed?<option key={time} value={time}>{time}</option>:null; })}</select></label>
                <div className="staff-modal-actions"><button type="submit" disabled={ownerWalkInSaving || !services.length || !ownerWalkInBarber}>{ownerWalkInSaving?tr('Adding booking...', 'Adding booking...'):tr('Add Booking', 'Add Booking')}</button><button type="button" className="secondary" onClick={()=>{setShowOwnerAddBooking(false);setShowWalkInServiceOptions(false)}} disabled={ownerWalkInSaving}>{tr('Cancel', 'Cancel')}</button></div>
                {!services.length && <p className="booking-note">{tr('No active services are available.', 'No active services are available.')}</p>}
                {!barbers.length && <p className="booking-note">{tr('No active barbers are available.', 'No active barbers are available.')}</p>}
                <p className="booking-note">{tr('The system checks shop hours, days off and schedule conflicts before saving. Today only.', 'The system checks shop hours, days off and schedule conflicts before saving. Today only.')}</p>
              </form>
            </section>
          </div>
        )}

        {selectedStaffBooking && (
          <div className="staff-booking-overlay" onClick={(event) => { if (event.target === event.currentTarget) setSelectedStaffBooking(null) }}>
            <section className={`staff-booking-modal${selectedStaffBooking?.customer?.id && String(editingCustomerId) === String(selectedStaffBooking.customer.id) ? ' is-customer-editing' : ''}`} role="dialog" aria-modal="true" aria-label={tr('จัดการคิว', 'Manage booking')}>
              {selectedStaffBooking?.customer?.id && String(editingCustomerId) !== String(selectedStaffBooking.customer.id) && (
                <div className="customer-edit-entry">
                  <button
                    type="button"
                    className="customer-edit-pencil"
                    aria-label={tr('แก้ไขข้อมูลลูกค้า', 'Edit customer details')}
                    title={tr('แก้ไขข้อมูลลูกค้า', 'Edit customer details')}
                    onClick={() => startCustomerEdit(selectedStaffBooking.customer)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" /></svg>
                  </button>
                </div>
              )}
              {selectedStaffBooking?.customer?.id && String(editingCustomerId) === String(selectedStaffBooking.customer.id) && (
                <div className="customer-edit-screen">
                  <span className="gold-text">CUSTOMER PROFILE / EDIT</span>
                  <h2>{tr('แก้ไขข้อมูลลูกค้า', 'Edit Customer Details')}</h2>
                  <p className="customer-edit-description">{tr('แก้ไขข้อมูลลูกค้าในส่วนนี้ แล้วกดบันทึกเพื่ออัปเดตข้อมูล', 'Update the customer information below and save your changes.')}</p>
                  {renderCustomerEditForm(selectedStaffBooking.customer.id)}
                </div>
              )}

              <button className="staff-modal-close" type="button" onClick={() => { setEditingCustomerId(''); setSelectedStaffBooking(null) }}>×</button>
              <span className="gold-text">BOOKING DETAILS</span>
              <h2>{selectedStaffBooking.customer?.full_name || tr('ลูกค้า', 'Customer')}</h2>
              <div className="staff-booking-details">
                <p><b>{tr('บริการ', 'Service')}:</b> {selectedStaffBooking.service_name_snapshot || '-'}</p>
                <p><b>{tr('ช่าง', 'Barber')}:</b> {selectedStaffBooking.barber?.full_name || '-'}</p>
                <p><b>{tr('เวลา', 'Time')}:</b> {formatDateTime(selectedStaffBooking.starts_at, language)}</p>
                <p><b>{tr('สถานะ', 'Status')}:</b> {statusLabel(selectedStaffBooking.status, language)}</p>
                {selectedStaffBooking.customer?.phone && <p><b>{tr('โทรศัพท์', 'Phone')}:</b> {selectedStaffBooking.customer.phone}</p>}
              </div>
              {!['Cancelled', 'Completed', 'No Show'].includes(selectedStaffBooking.status) && (
                <button
                  type="button"
                  className="customer-profile-cancel"
                  onClick={() => handleStaffCancelBooking(selectedStaffBooking)}
                  disabled={loading}
                >
                  {tr('\u0e22\u0e01\u0e40\u0e25\u0e34\u0e01\u0e04\u0e34\u0e27\u0e19\u0e35\u0e49', 'Cancel this booking')}
                </button>
              )}
              <label>{tr('เปลี่ยนสถานะ', 'Change status')}
                <select value={selectedStaffBooking.status || 'Confirmed'} disabled={loading || ['In Progress', 'Completed'].includes(selectedStaffBooking.status)} onChange={async (event) => {
                  const nextStatus = event.target.value
                  if (nextStatus === 'Cancelled') {
                    await handleStaffCancelBooking(selectedStaffBooking)
                    return
                  }
                  const saved = await handleStaffBookingUpdate(selectedStaffBooking.id, { status: nextStatus })
                  if (saved) setSelectedStaffBooking((previous) => previous ? { ...previous, status: nextStatus } : previous)
                }}>
                  {['Confirmed', 'Checked In', 'No Show', ...(['In Progress', 'Completed'].includes(selectedStaffBooking.status) ? [selectedStaffBooking.status] : [])].map((status) => <option key={status} value={status} disabled={['In Progress', 'Completed'].includes(status)}>{statusLabel(status, language)}</option>)}
                </select>
              </label>
              <label>{tr('การชำระเงิน', 'Payment status')}
                <select value={selectedStaffBooking.payment_status || 'Unpaid'} disabled={loading || ['Cancelled', 'No Show'].includes(selectedStaffBooking.status)} onChange={async (event) => {
                  const nextPaymentStatus = event.target.value
                  const saved = await handleStaffBookingUpdate(selectedStaffBooking.id, { payment_status: nextPaymentStatus })
                  if (saved) setSelectedStaffBooking((previous) => previous ? { ...previous, payment_status: nextPaymentStatus } : previous)
                }}>
                  {['Unpaid', 'Paid', 'Refunded'].map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </label>
              <div className="staff-modal-actions">
                {isOwner && <button type="button" className="customer-profile-cancel" disabled={loading} onClick={() => handleDeleteStaffBooking(selectedStaffBooking)}>{tr('ลบคิวนี้', 'Delete booking')}</button>}
                <button type="button" className="secondary" onClick={() => setSelectedStaffBooking(null)}>{tr('ปิด', 'Close')}</button>
              </div>
            </section>
          </div>
        )}
        {showLogoutConfirm && user && (
          <div className="staff-logout-overlay" role="presentation" onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowLogoutConfirm(false)
          }}>
            <section className="staff-logout-dialog" role="alertdialog" aria-modal="true" aria-labelledby="staff-logout-title">
              <h2 id="staff-logout-title">{tr('ยืนยันออกจากระบบ', 'Confirm Sign Out')}</h2>
              <p>{tr('คุณต้องการออกจากระบบใช่หรือไม่?', 'Are you sure you want to sign out?')}</p>
              <div className="staff-logout-actions">
                <button type="button" className="secondary" onClick={() => setShowLogoutConfirm(false)} disabled={loading}>{tr('ยกเลิก', 'Cancel')}</button>
                <button type="button" onClick={handleLogout} disabled={loading}>{loading ? tr('กำลังดำเนินการ...', 'Please wait...') : tr('ยืนยันออกจากระบบ', 'Sign Out')}</button>
              </div>
            </section>
          </div>
        )}
        {message && <div className="auth-message" role="status">{message}</div>}
      </main>

      {showBrandSplash && <div className="mickey-splash" aria-hidden="true"><strong>FADE</strong></div>}
      <footer>FADE BARBER STUDIO © 2026</footer>
    </div>
  )
}

export default App