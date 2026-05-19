import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Login from './Login';
import Register from './Register';

function App() {
  const [events, setEvents] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(1); 
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [formData, setFormData] = useState({ seats: 1 });
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [view, setView] = useState('home');
  const [userBookings, setUserBookings] = useState([]);

  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = windowWidth <= 768;

  useEffect(() => {
    axios.get('http://localhost:5000/events')
      .then(response => setEvents(response.data))
      .catch(error => console.error("Σφάλμα φόρτωσης:", error));
  }, []);

  const fetchBookings = () => {
    if (!user) return;
    axios.get(`http://localhost:5000/user/bookings/${user.id}`)
      .then(res => setUserBookings(res.data))
      .catch(err => console.error("Σφάλμα κρατήσεων:", err));
  };

  const handleDeleteBooking = (bookingId) => {
    if (window.confirm("Θέλετε σίγουρα να ακυρώσετε αυτή την κράτηση;")) {
      axios.delete(`http://localhost:5000/bookings/${bookingId}`)
        .then(() => {
          alert("Η κράτηση ακυρώθηκε!");
          fetchBookings();
        })
        .catch(err => alert("Σφάλμα κατά τη διαγραφή."));
    }
  };

  useEffect(() => {
    if (view === 'profile') fetchBookings();
  }, [view]);

  const sliderEvents = events.filter(event => 
    event.title !== "Περιμένοντας τον Γκοντό" && 
    event.title !== "Ο Τυχαίος Θάνατος ενός Αναρχικού" && 
    event.title !== "Master Class" &&
    event.title !== "Φιλουμένα Μαρτουράνο"
  );

  const nextSlide = () => {
    if (!isTransitioning) return;
    setIsTransitioning(true);
    setCurrentIndex(prev => prev + 1);
  };

  const prevSlide = () => {
    if (!isTransitioning) return;
    setIsTransitioning(true);
    setCurrentIndex(prev => prev - 1);
  };

  useEffect(() => {
    if (sliderEvents.length === 0) return;
    if (currentIndex === sliderEvents.length + 1) {
      setTimeout(() => {
        setIsTransitioning(false);
        setCurrentIndex(1);
      }, 700);
    }
    if (currentIndex === 0) {
      setTimeout(() => {
        setIsTransitioning(false);
        setCurrentIndex(sliderEvents.length);
      }, 700);
    }
    if (!isTransitioning) {
      setTimeout(() => setIsTransitioning(true), 50);
    }
  }, [currentIndex, sliderEvents.length, isTransitioning]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setView('home');
  };

  const handleSeatChange = (e) => {
    let value = parseInt(e.target.value);
    if (isNaN(value) || value < 1) value = 1;
    else if (value > 10) value = 10;
    setFormData({ ...formData, seats: value });
  };

  const handleBooking = (e) => {
    e.preventDefault();
    const bookingData = { event_id: selectedEvent.id, user_id: user.id, seats: parseInt(formData.seats) };
    axios.post('http://localhost:5000/bookings', bookingData)
      .then(res => {
        alert("Η κράτηση αποθηκεύτηκε επιτυχώς!");
        setSelectedEvent(null);
        setFormData({ seats: 1 });
      })
      .catch(err => alert("Σφάλμα κατά την κράτηση."));
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Μη διαθέσιμη ημερομηνία";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Σφάλμα ημερομηνίας";
    const datePart = date.toLocaleDateString('el-GR', { day: 'numeric', month: 'long', year: 'numeric' });
    const timePart = date.toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit', hour12: true });
    return `${datePart} | ${timePart}`;
  };

  const extendedEvents = sliderEvents.length > 0 ? [sliderEvents[sliderEvents.length - 1], ...sliderEvents, sliderEvents[0]] : [];

  return (
    <div style={{ backgroundColor: '#0a0a0a', color: '#e3e3e3', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif', overflowX: 'hidden' }}>
      
      <nav style={{ 
        padding: isMobile ? '15px 20px' : '20px 60px', 
        backgroundColor: '#000', 
        borderBottom: '1px solid #222', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        position: 'sticky', 
        top: 0, 
        zIndex: 1000 
      }}>
        <h1 onClick={() => setView('home')} style={{ margin: 0, fontSize: isMobile ? '22px' : '28px', fontWeight: 'bold', color: '#42f563', cursor: 'pointer' }}>Stage.gr</h1>
        
        <div style={{ display: 'flex', gap: isMobile ? '12px' : '30px', alignItems: 'center' }}>
          {!isMobile && <span onClick={() => setView('home')} style={{ cursor: 'pointer', fontSize: '18px', fontWeight: '800', color: '#fff' }}>ΑΡΧΙΚΗ</span>}
          
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '12px' : '25px' }}>
              <div onClick={() => setView('profile')} style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                <div style={{ 
                  width: isMobile ? '40px' : '48px', 
                  height: isMobile ? '40px' : '48px', 
                  backgroundColor: '#42f563', 
                  borderRadius: '50%', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  color: '#000', 
                  fontWeight: 'bold',
                  fontSize: isMobile ? '18px' : '22px'
                }}>
                  {user.name.charAt(0).toUpperCase()}
                </div>
                {!isMobile && <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '18px' }}>{user.name.toUpperCase()}</span>}
              </div>
              <button 
                onClick={handleLogout} 
                style={{ 
                  background: 'none', 
                  border: '2px solid #ff4444', 
                  color: '#ff4444', 
                  padding: isMobile ? '8px 16px' : '10px 22px', 
                  cursor: 'pointer', 
                  borderRadius: '25px', 
                  fontWeight: 'bold', 
                  fontSize: isMobile ? '13px' : '15px',
                  transition: '0.3s'
                }}
                onMouseOver={(e) => { e.target.style.backgroundColor = '#ff4444'; e.target.style.color = '#fff'; }}
                onMouseOut={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = '#ff4444'; }}
              >LOGOUT</button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '12px' }}>
              <button 
                onClick={() => setView('login')} 
                style={{ 
                  backgroundColor: 'transparent', 
                  border: '2px solid #42f563', 
                  color: '#42f563', 
                  padding: isMobile ? '10px 20px' : '12px 35px', 
                  borderRadius: '30px', 
                  fontWeight: 'bold', 
                  fontSize: isMobile ? '14px' : '18px',
                  cursor: 'pointer',
                  transition: '0.3s'
                }}
                onMouseOver={(e) => e.target.style.backgroundColor = 'rgba(52, 168, 83, 0.1)'}
                onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
              >LOGIN</button>
              <button 
                onClick={() => setView('register')} 
                style={{ 
                  backgroundColor: '#8a2be2', 
                  border: 'none', 
                  color: '#fff', 
                  padding: isMobile ? '10px 20px' : '12px 35px', 
                  borderRadius: '30px', 
                  fontWeight: 'bold', 
                  fontSize: isMobile ? '14px' : '18px',
                  cursor: 'pointer',
                  transition: '0.3s'
                }}
                onMouseOver={(e) => e.target.style.backgroundColor = '#9b42f5'}
                onMouseOut={(e) => e.target.style.backgroundColor = '#8a2be2'}
              >ΕΓΓΡΑΦΗ</button>
            </div>
          )}
        </div>
      </nav>

      {view === 'home' && (
        <>
          {}
          {sliderEvents.length > 0 && (
            <div style={{ position: 'relative', height: isMobile ? '350px' : '550px', backgroundColor: '#000', overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
              <button onClick={prevSlide} style={{ position: 'absolute', left: isMobile ? '10px' : '30px', zIndex: 120, background: 'rgba(0,0,0,0.5)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '50%', width: isMobile ? '35px' : '50px', height: isMobile ? '35px' : '50px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: isMobile ? '16px' : '20px' }}>❮</button>
              <button onClick={nextSlide} style={{ position: 'absolute', right: isMobile ? '10px' : '30px', zIndex: 120, background: 'rgba(0,0,0,0.5)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '50%', width: isMobile ? '35px' : '50px', height: isMobile ? '35px' : '50px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: isMobile ? '16px' : '20px' }}>❯</button>

              <div style={{ display: 'flex', width: '100%', height: '100%', transition: isTransitioning ? 'transform 0.7s cubic-bezier(0.4, 0, 0.2, 1)' : 'none', transform: `translateX(-${currentIndex * 100}%)` }}>
                {extendedEvents.map((event, index) => (
                  <div key={index} style={{ minWidth: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: isMobile ? '0' : '0 100px', boxSizing: 'border-box' }}>
                    {!isMobile && <div style={{ width: '20%', height: '350px', opacity: 0.1 }}><img src={sliderEvents[(index - 2 + sliderEvents.length) % sliderEvents.length]?.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /></div>}
                    <div style={{ position: 'relative', height: isMobile ? '100%' : '480px', width: '100%', maxWidth: isMobile ? '100%' : 'fit-content', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.8)' }}>
                      <img src={event.image_url} alt="" style={{ height: '100%', width: '100%', display: 'block', objectFit: isMobile ? 'cover' : 'contain' }} />
                      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: isMobile ? '40px 20px 20px' : '50px 20px 20px', background: 'linear-gradient(transparent, rgba(0,0,0,0.95))' }}>
                        <h2 style={{ fontSize: isMobile ? '26px' : '42px', margin: 0, color: '#fff', textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}>{event.title}</h2>
                        <p style={{ color: '#42f563', fontSize: isMobile ? '16px' : '20px', fontWeight: '600', margin: '5px 0' }}>{event.theater_name}</p>
                      </div>
                    </div>
                    {!isMobile && <div style={{ width: '20%', height: '350px', opacity: 0.1 }}><img src={sliderEvents[index % sliderEvents.length]?.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /></div>}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ 
            maxWidth: '1200px', 
            margin: isMobile ? '-15px 15px 40px 15px' : '-45px auto 40px auto', 
            position: 'relative', 
            zIndex: 100, 
            backgroundColor: '#161617', 
            padding: isMobile ? '30px 20px' : '40px 60px', 
            borderRadius: '15px', 
            border: '1px solid #333',
            textAlign: 'center' 
          }}>
            <h3 style={{ margin: 0, fontSize: isMobile ? '22px' : '32px', color: '#fff' }}>
              Anakαλύψτε <span style={{ color: '#42f563' }}>{events.length}</span> παραστάσεις.
            </h3>
            
            <p style={{ 
              margin: '20px 0', 
              color: '#bbb', 
              fontSize: isMobile ? '15px' : '18px', 
              lineHeight: '1.6',
              maxWidth: '800px',
              marginLeft: 'auto',
              marginRight: 'auto'
             }}>
              Κεντρικός κόμβος ενημέρωσης για τρέχουσες θεατρικές σκηνές. Ενημερωθείτε για τις διαθέσιμες θεατρικές παραγωγές, δείτε αναλυτικά τις διαθέσιμες ημερομηνίες και ολοκληρώστε την κράτησή σας άμεσα.
            </p>

            <div style={{ 
              height: '1px', 
              background: 'linear-gradient(90deg, transparent, #333, transparent)', 
              margin: '25px 0' 
            }}></div>

            <h4 style={{ 
              margin: '0', 
              fontSize: isMobile ? '18px' : '24px', 
              color: '#fff', 
              fontWeight: '600' 
            }}>
              Δείτε τις διαθέσιμες παραστάσεις παρακάτω!
            </h4>
          </div>

          <div style={{ 
            maxWidth: '1600px', 
            margin: '0 auto', 
            padding: isMobile ? '0 15px' : '0 60px', 
            display: 'flex', 
            justifyContent: 'flex-end',
            marginBottom: isMobile ? '-10px' : '-30px'
          }}>
            <p style={{ margin: 0, color: '#888', fontSize: '17px', letterSpacing: '1px' }}>
              Σύστημα <span style={{ color: '#42f563', fontWeight: 'bold' }}>Κρατήσεων</span>
            </p>
          </div>

          <div style={{ padding: isMobile ? '20px 15px' : '50px 60px', maxWidth: '1600px', margin: '0 auto', display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(4, 1fr)', gap: isMobile ? '20px' : '30px' }}>
            {events.map(event => (
              <div 
                key={event.id} 
                style={{ 
                  backgroundColor: '#161617', 
                  borderRadius: '12px', 
                  overflow: 'hidden', 
                  border: '1px solid #222',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => { 
                  e.currentTarget.style.transform = 'translateY(-10px) scale(1.02)'; 
                  e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.5)'; 
                }}
                onMouseLeave={(e) => { 
                  e.currentTarget.style.transform = 'translateY(0) scale(1)'; 
                  e.currentTarget.style.boxShadow = 'none'; 
                }}
              >
                <div style={{ position: 'relative', height: isMobile ? '400px' : '500px', backgroundColor: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundImage: `url(${event.poster_url || event.image_url})`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'blur(15px) brightness(0.4)' }}></div>
                    <img src={event.poster_url || event.image_url} alt="" style={{ position: 'relative', maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', zIndex: 1 }} />
                </div>
                <div style={{ padding: '20px' }}>
                  <p style={{ margin: 0, color: '#42f563', fontSize: '15px' }}>{formatDate(event.date_time).toUpperCase()}</p>
                  <h4 style={{ margin: '5px 0', fontSize: '1.1rem', color: '#fff' }}>{event.title}</h4>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '15px' }}>
                    <span style={{ color: '#bbb', fontSize: '13px' }}>{event.theater_name}</span>
                    <button onClick={() => { 
                      if (!user) {
                        alert("Πρέπει να συνδεθείτε για να κάνετε κράτηση!");
                        setView('login');
                      } else {
                        setSelectedEvent(event);
                      }
                    }} style={{ padding: '10px 20px', backgroundColor: '#42f563', color: '#000', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>ΚΡΑΤΗΣΗ</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {view === 'profile' && user && (
        <div style={{ padding: isMobile ? '30px 15px' : '50px 60px', maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ backgroundColor: '#161617', padding: isMobile ? '25px 20px' : '35px', borderRadius: '16px', border: '1px solid #2a2a2c', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                <h2 style={{ color: '#fff', fontSize: isMobile ? '22px' : '28px', fontWeight: '700', margin: 0, letterSpacing: '0.5px' }}>Οι κρατήσεις μου</h2>
                {!isMobile && (
                    <button onClick={() => setView('home')} style={{ backgroundColor: 'transparent', border: '1px solid #444', color: '#bbb', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' }}>Επιστροφή</button>
                )}
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {userBookings.length === 0 ? (
                <p style={{ color: '#666', textAlign: 'center', padding: '30px', fontSize: '15px' }}>Δεν έχετε κάνει καμία κράτηση ακόμα.</p>
              ) : (
                userBookings.map(booking => (
                  <div key={booking.id} style={{ 
                    backgroundColor: '#0a0a0a', 
                    padding: '20px', 
                    borderRadius: '12px', 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    border: '1px solid #222',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                  }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <h4 style={{ margin: 0, color: '#fff', fontSize: isMobile ? '17px' : '20px', fontWeight: '600' }}>{booking.title}</h4>
                      <p style={{ margin: 0, color: '#42f563', fontSize: '13px', fontWeight: '500', letterSpacing: '0.5px' }}>{formatDate(booking.event_date)}</p>
                    
                      <div style={{ marginTop: '4px' }}>
                        <span style={{ 
                          backgroundColor: 'rgba(66, 245, 99, 0.1)', 
                          color: '#42f563', 
                          padding: '4px 10px', 
                          borderRadius: '6px', 
                          fontSize: '12px', 
                          fontWeight: 'bold',
                          border: '1px solid rgba(66, 245, 99, 0.2)'
                        }}>
                          Θέσεις: {booking.seat_number}
                        </span>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => handleDeleteBooking(booking.id)} 
                      style={{ 
                        border: '1px solid #ff4444', 
                        color: '#ff4444', 
                        background: 'transparent', 
                        padding: '10px 16px', 
                        borderRadius: '8px', 
                        fontSize: '13px', 
                        fontWeight: 'bold', 
                        cursor: 'pointer',
                        transition: '0.3s'
                      }}
                      onMouseOver={(e) => { e.target.style.backgroundColor = '#ff4444'; e.target.style.color = '#fff'; }}
                      onMouseOut={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = '#ff4444'; }}
                    >
                      ΑΚΥΡΩΣΗ
                    </button>
                  </div>
                ))
              )}
            </div>
            {isMobile && (
                <button onClick={() => setView('home')} style={{ marginTop: '25px', background: 'none', border: 'none', color: '#888', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', fontWeight: '500' }}>← Επιστροφή στην Αρχική</button>
            )}
          </div>
        </div>
      )}

      {selectedEvent && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.95)', display: 'flex', justifyContent: 'center', alignItems: isMobile ? 'flex-end' : 'center', zIndex: 2000 }}>
          <div style={{ backgroundColor: '#1c1c1e', padding: '30px', borderRadius: isMobile ? '20px 20px 0 0' : '16px', width: isMobile ? '100%' : '450px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ color: '#fff', margin: 0 }}>{selectedEvent.title}</h2>
            <p style={{ color: '#ccc', margin: '20px 0', fontSize: '14px' }}>{selectedEvent.info_text}</p>
            <form onSubmit={handleBooking}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span style={{ color: '#bbb' }}>Σύνολο:</span>
                <span style={{ color: '#42f563', fontWeight: 'bold' }}>{(selectedEvent.price * formData.seats).toFixed(2)}€</span>
              </div>
              <input type="number" min="1" max="10" value={formData.seats} style={{ width: '100%', padding: '12px', boxSizing: 'border-box', borderRadius: '8px', border: '1px solid #333', backgroundColor: '#000', color: '#fff', marginBottom: '20px' }} onChange={handleSeatChange} />
              <button type="submit" style={{ width: '100%', padding: '15px', backgroundColor: '#42f563', color: '#000', border: 'none', borderRadius: '8px', fontWeight: 'bold' }}>ΕΠΙΒΕΒΑΙΩΣΗ</button>
              <button type="button" onClick={() => setSelectedEvent(null)} style={{ width: '100%', marginTop: '15px', background: 'none', border: 'none', color: '#ff4444' }}>ΑΚΥΡΩΣΗ</button>
            </form>
          </div>
        </div>
      )}

      {view === 'login' && <div style={{ padding: '60px 0' }}><Login onLoginSuccess={(userData) => { setUser(userData); setView('home'); }} switchToRegister={() => setView('register')} /></div>}
      {view === 'register' && <div style={{ padding: '60px 0' }}><Register onLoginSuccess={(userData) => { setUser(userData); setView('home'); }} switchToLogin={() => setView('login')} /></div>}
    </div>
  );
}

export default App;