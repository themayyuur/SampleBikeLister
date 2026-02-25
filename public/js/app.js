// EliteMotors - Main Application Logic

// Home Page App
function homeApp() {
    return {
        latestBikes: [],
        testimonials: [],
        loading: true,
        
        async init() {
            await this.fetchLatestBikes();
            await this.fetchTestimonials();
            this.loading = false;
        },
        
        async fetchLatestBikes() {
            if (!isSupabaseConfigured() || !supabase) {
                this.latestBikes = this.getDemoBikes();
                return;
            }
            
            try {
                // Fetch latest 3 published bikes with their first image
                const { data: bikes, error } = await supabase
                    .from('bikes')
                    .select('*')
                    .eq('is_published', true)
                    .order('created_at', { ascending: false })
                    .limit(3);
                
                if (error) throw error;
                
                // Fetch images for each bike
                for (let bike of bikes) {
                    const { data: images } = await supabase
                        .from('bike_images')
                        .select('image_url')
                        .eq('bike_id', bike.id)
                        .limit(1);
                    
                    bike.image_url = images?.[0]?.image_url || null;
                }
                
                this.latestBikes = bikes;
            } catch (error) {
                console.error('Error fetching bikes:', error);
                this.latestBikes = this.getDemoBikes();
            }
        },
        
        async fetchTestimonials() {
            if (!isSupabaseConfigured() || !supabase) {
                this.testimonials = [];
                return;
            }
            
            try {
                const { data, error } = await supabase
                    .from('testimonials')
                    .select('*')
                    .order('created_at', { ascending: false })
                    .limit(3);
                
                if (error) throw error;
                this.testimonials = data || [];
            } catch (error) {
                console.error('Error fetching testimonials:', error);
                this.testimonials = [];
            }
        },
        
        getDemoBikes() {
            return [
                {
                    id: 'demo-1',
                    title: 'Ducati Panigale V4',
                    price: 28500,
                    model_year: 2023,
                    description: 'Pristine condition, low miles. The ultimate Italian sportbike.',
                    miles_run: 3200,
                    image_url: 'https://images.unsplash.com/photo-1578047798395-2cbf6263c467?w=600'
                },
                {
                    id: 'demo-2',
                    title: 'BMW S1000RR',
                    price: 22900,
                    model_year: 2022,
                    description: 'German precision engineering. Track-ready performance.',
                    miles_run: 5400,
                    image_url: 'https://images.unsplash.com/photo-1563156400-283584bf1dde?w=600'
                },
                {
                    id: 'demo-3',
                    title: 'Kawasaki Ninja H2',
                    price: 31500,
                    model_year: 2023,
                    description: 'Supercharged beast. Unmatched acceleration.',
                    miles_run: 2100,
                    image_url: 'https://images.unsplash.com/photo-1550016282-07c7f698c22f?w=600'
                }
            ];
        }
    };
}

// Inventory Page App
function inventoryApp() {
    return {
        bikes: [],
        loading: true,
        filter: 'all',
        sortBy: 'newest',
        
        async init() {
            await this.fetchBikes();
            this.loading = false;
        },
        
        async fetchBikes() {
            if (!isSupabaseConfigured() || !supabase) {
                this.bikes = this.getDemoBikes();
                return;
            }
            
            try {
                let query = supabase
                    .from('bikes')
                    .select('*')
                    .eq('is_published', true);
                
                // Apply sorting
                if (this.sortBy === 'newest') {
                    query = query.order('created_at', { ascending: false });
                } else if (this.sortBy === 'price-low') {
                    query = query.order('price', { ascending: true });
                } else if (this.sortBy === 'price-high') {
                    query = query.order('price', { ascending: false });
                } else if (this.sortBy === 'year') {
                    query = query.order('model_year', { ascending: false });
                }
                
                const { data: bikes, error } = await query;
                
                if (error) throw error;
                
                // Fetch images for each bike
                for (let bike of bikes) {
                    const { data: images } = await supabase
                        .from('bike_images')
                        .select('image_url')
                        .eq('bike_id', bike.id)
                        .limit(1);
                    
                    bike.image_url = images?.[0]?.image_url || null;
                }
                
                this.bikes = bikes;
            } catch (error) {
                console.error('Error fetching bikes:', error);
                this.bikes = this.getDemoBikes();
            }
        },
        
        getDemoBikes() {
            return [
                {
                    id: 'demo-1',
                    title: 'Ducati Panigale V4',
                    price: 28500,
                    model_year: 2023,
                    description: 'Pristine condition, low miles. The ultimate Italian sportbike.',
                    miles_run: 3200,
                    engine_cc: 1103,
                    bhp: 214,
                    image_url: 'https://images.unsplash.com/photo-1578047798395-2cbf6263c467?w=600'
                },
                {
                    id: 'demo-2',
                    title: 'BMW S1000RR',
                    price: 22900,
                    model_year: 2022,
                    description: 'German precision engineering. Track-ready performance.',
                    miles_run: 5400,
                    engine_cc: 999,
                    bhp: 205,
                    image_url: 'https://images.unsplash.com/photo-1563156400-283584bf1dde?w=600'
                },
                {
                    id: 'demo-3',
                    title: 'Kawasaki Ninja H2',
                    price: 31500,
                    model_year: 2023,
                    description: 'Supercharged beast. Unmatched acceleration.',
                    miles_run: 2100,
                    engine_cc: 998,
                    bhp: 228,
                    image_url: 'https://images.unsplash.com/photo-1550016282-07c7f698c22f?w=600'
                },
                {
                    id: 'demo-4',
                    title: 'Yamaha YZF-R1',
                    price: 19500,
                    model_year: 2021,
                    description: 'MotoGP-derived technology. Track weapon.',
                    miles_run: 8200,
                    engine_cc: 998,
                    bhp: 197,
                    image_url: 'https://images.unsplash.com/photo-1752942391576-3582741e4955?w=600'
                },
                {
                    id: 'demo-5',
                    title: 'Honda CBR1000RR-R',
                    price: 26900,
                    model_year: 2023,
                    description: 'Fireblade perfection. Japanese reliability.',
                    miles_run: 1800,
                    engine_cc: 1000,
                    bhp: 214,
                    image_url: 'https://images.unsplash.com/photo-1578047798395-2cbf6263c467?w=600'
                },
                {
                    id: 'demo-6',
                    title: 'Aprilia RSV4',
                    price: 24500,
                    model_year: 2022,
                    description: 'V4 Italian masterpiece. Race-winning DNA.',
                    miles_run: 4500,
                    engine_cc: 1099,
                    bhp: 217,
                    image_url: 'https://images.unsplash.com/photo-1563156400-283584bf1dde?w=600'
                }
            ];
        },
        
        async sortBikes() {
            this.loading = true;
            await this.fetchBikes();
            this.loading = false;
        }
    };
}

// Bike Detail Page App
function bikeDetailApp() {
    return {
        bike: null,
        images: [],
        currentImage: 0,
        loading: true,
        notFound: false,
        
        async init() {
            const urlParams = new URLSearchParams(window.location.search);
            const bikeId = urlParams.get('id');
            
            if (!bikeId) {
                this.notFound = true;
                this.loading = false;
                return;
            }
            
            await this.fetchBike(bikeId);
            this.loading = false;
        },
        
        async fetchBike(bikeId) {
            // Check for demo bikes
            if (bikeId.startsWith('demo-')) {
                this.bike = this.getDemoBike(bikeId);
                this.images = this.bike ? [{ image_url: this.bike.image_url }] : [];
                if (!this.bike) this.notFound = true;
                return;
            }
            
            if (!isSupabaseConfigured() || !supabase) {
                this.bike = this.getDemoBike(bikeId);
                this.images = this.bike ? [{ image_url: this.bike.image_url }] : [];
                if (!this.bike) this.notFound = true;
                return;
            }
            
            try {
                // Fetch bike details
                const { data: bike, error } = await supabase
                    .from('bikes')
                    .select('*')
                    .eq('id', bikeId)
                    .eq('is_published', true)
                    .single();
                
                if (error || !bike) {
                    this.notFound = true;
                    return;
                }
                
                // Fetch all images for this bike
                const { data: images } = await supabase
                    .from('bike_images')
                    .select('*')
                    .eq('bike_id', bikeId)
                    .order('created_at', { ascending: true });
                
                this.bike = bike;
                this.images = images || [];
                
                if (this.images.length === 0) {
                    this.images = [{ image_url: 'https://images.unsplash.com/photo-1578047798395-2cbf6263c467?w=800' }];
                }
            } catch (error) {
                console.error('Error fetching bike:', error);
                this.notFound = true;
            }
        },
        
        getDemoBike(bikeId) {
            const demoBikes = {
                'demo-1': {
                    id: 'demo-1',
                    title: 'Ducati Panigale V4',
                    price: 28500,
                    model_year: 2023,
                    description: 'Pristine condition, low miles. The ultimate Italian sportbike.',
                    long_description: `<p>The Ducati Panigale V4 represents the pinnacle of Italian motorcycle engineering. This particular example comes to us with just 3,200 miles on the clock, having been meticulously maintained by its previous owner.</p>
                    <p>Featuring the legendary Desmosedici Stradale V4 engine derived directly from MotoGP technology, this machine produces an astounding 214 horsepower while delivering a symphony of exhaust notes that only a Ducati can provide.</p>
                    <p>The bike comes equipped with Ducati's full electronics package including:</p>
                    <ul>
                        <li>Ducati Traction Control EVO 2</li>
                        <li>Ducati Wheelie Control EVO</li>
                        <li>Ducati Slide Control</li>
                        <li>Ducati Quick Shift up/down</li>
                        <li>Riding Modes (Race, Sport, Street, Wet)</li>
                    </ul>
                    <p>This is more than a motorcycle—it's a rolling piece of art that demands attention wherever it goes.</p>`,
                    miles_run: 3200,
                    engine_cc: 1103,
                    bhp: 214,
                    number_of_owners: 1,
                    insurance_validity: '2025-12-31',
                    image_url: 'https://images.unsplash.com/photo-1578047798395-2cbf6263c467?w=800'
                },
                'demo-2': {
                    id: 'demo-2',
                    title: 'BMW S1000RR',
                    price: 22900,
                    model_year: 2022,
                    description: 'German precision engineering. Track-ready performance.',
                    long_description: `<p>The BMW S1000RR has been the benchmark for superbike performance since its debut, and this 2022 model continues that legacy with even more refinement and technology.</p>
                    <p>With its distinctive asymmetric headlight design and aggressive stance, the S1000RR is instantly recognizable on any road or track. The inline-four engine produces 205 horsepower with a precision that only German engineering can deliver.</p>
                    <p>Key features include:</p>
                    <ul>
                        <li>BMW Dynamic Traction Control</li>
                        <li>ABS Pro cornering</li>
                        <li>Hill Start Control</li>
                        <li>Shift Assistant Pro</li>
                        <li>6.5" TFT display with connectivity</li>
                    </ul>
                    <p>This example has been tastefully maintained with full service history available.</p>`,
                    miles_run: 5400,
                    engine_cc: 999,
                    bhp: 205,
                    number_of_owners: 2,
                    insurance_validity: '2025-08-15',
                    image_url: 'https://images.unsplash.com/photo-1563156400-283584bf1dde?w=800'
                },
                'demo-3': {
                    id: 'demo-3',
                    title: 'Kawasaki Ninja H2',
                    price: 31500,
                    model_year: 2023,
                    description: 'Supercharged beast. Unmatched acceleration.',
                    long_description: `<p>The Kawasaki Ninja H2 is unlike any other production motorcycle. Its supercharged engine represents a bold statement from Kawasaki, utilizing technology developed across the entire Kawasaki Heavy Industries group.</p>
                    <p>The centrifugal supercharger, designed by the Gas Turbine & Machinery Company, provides seamless boost delivery resulting in relentless acceleration throughout the entire rev range.</p>
                    <p>Specifications and features:</p>
                    <ul>
                        <li>Supercharged 998cc inline-four</li>
                        <li>228 horsepower at the crank</li>
                        <li>KIBS (Kawasaki Intelligent Brake System)</li>
                        <li>KLCM (Launch Control Mode)</li>
                        <li>Self-healing paint technology</li>
                    </ul>
                    <p>This Ninja H2 is a true collector's item with minimal mileage and in absolutely pristine condition.</p>`,
                    miles_run: 2100,
                    engine_cc: 998,
                    bhp: 228,
                    number_of_owners: 1,
                    insurance_validity: '2026-03-20',
                    image_url: 'https://images.unsplash.com/photo-1550016282-07c7f698c22f?w=800'
                }
            };
            return demoBikes[bikeId] || null;
        },
        
        nextImage() {
            this.currentImage = (this.currentImage + 1) % this.images.length;
        },
        
        prevImage() {
            this.currentImage = (this.currentImage - 1 + this.images.length) % this.images.length;
        },
        
        setImage(index) {
            this.currentImage = index;
        },
        
        getCurrentImageUrl() {
            return this.images[this.currentImage]?.image_url || 'https://images.unsplash.com/photo-1578047798395-2cbf6263c467?w=800';
        }
    };
}

// Contact Page App
function contactApp() {
    return {
        form: {
            name: '',
            email: '',
            phone: '',
            message: ''
        },
        loading: false,
        success: false,
        error: null,
        
        async submitForm() {
            this.loading = true;
            this.error = null;
            this.success = false;
            
            // Validation
            if (!this.form.name || !this.form.email || !this.form.message) {
                this.error = 'Please fill in all required fields.';
                this.loading = false;
                return;
            }
            
            if (!this.validateEmail(this.form.email)) {
                this.error = 'Please enter a valid email address.';
                this.loading = false;
                return;
            }
            
            if (!isSupabaseConfigured() || !supabase) {
                // Demo mode - simulate success
                await new Promise(resolve => setTimeout(resolve, 1000));
                this.success = true;
                this.resetForm();
                this.loading = false;
                return;
            }
            
            try {
                const { error } = await supabase
                    .from('contact_messages')
                    .insert([{
                        name: this.form.name,
                        email: this.form.email,
                        phone: this.form.phone || null,
                        message: this.form.message
                    }]);
                
                if (error) throw error;
                
                this.success = true;
                this.resetForm();
            } catch (error) {
                console.error('Error submitting form:', error);
                this.error = 'Failed to send message. Please try again.';
            }
            
            this.loading = false;
        },
        
        validateEmail(email) {
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        },
        
        resetForm() {
            this.form = {
                name: '',
                email: '',
                phone: '',
                message: ''
            };
        }
    };
}

// Toast notification helper
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
