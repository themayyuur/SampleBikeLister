// EliteMotors - Admin Panel Logic

function adminApp() {
    return {
        // Auth state
        isAuthenticated: false,
        loginForm: { email: '', password: '' },
        loginLoading: false,
        loginError: null,
        
        // UI state
        currentTab: 'bikes',
        mobileMenuOpen: false,
        loading: true,
        
        // Data
        bikes: [],
        testimonials: [],
        messages: [],
        
        // Bike Modal
        bikeModalOpen: false,
        editingBike: null,
        savingBike: false,
        bikeForm: {
            title: '',
            model_year: new Date().getFullYear(),
            price: '',
            description: '',
            long_description: '',
            engine_cc: '',
            bhp: '',
            miles_run: '',
            number_of_owners: 1,
            insurance_validity: '',
            is_published: false,
            images: []
        },
        
        // Testimonial Modal
        testimonialModalOpen: false,
        savingTestimonial: false,
        testimonialForm: {
            customer_name: '',
            review: ''
        },
        
        async init() {
            // Check for existing session
            if (isSupabaseConfigured() && supabase) {
                const { data: { session } } = await supabase.auth.getSession();
                if (session) {
                    this.isAuthenticated = true;
                    await this.loadAllData();
                }
                
                // Listen for auth changes
                supabase.auth.onAuthStateChange((event, session) => {
                    this.isAuthenticated = !!session;
                    if (session) {
                        this.loadAllData();
                    }
                });
            }
            this.loading = false;
        },
        
        async login() {
            this.loginLoading = true;
            this.loginError = null;
            
            if (!isSupabaseConfigured() || !supabase) {
                this.loginError = 'Supabase not configured. Please update supabase-config.js';
                this.loginLoading = false;
                return;
            }
            
            try {
                const { data, error } = await supabase.auth.signInWithPassword({
                    email: this.loginForm.email,
                    password: this.loginForm.password
                });
                
                if (error) throw error;
                
                this.isAuthenticated = true;
                await this.loadAllData();
            } catch (error) {
                console.error('Login error:', error);
                this.loginError = error.message || 'Failed to sign in. Please check your credentials.';
            }
            
            this.loginLoading = false;
        },
        
        async logout() {
            if (supabase) {
                await supabase.auth.signOut();
            }
            this.isAuthenticated = false;
            this.bikes = [];
            this.testimonials = [];
            this.messages = [];
        },
        
        async loadAllData() {
            this.loading = true;
            await Promise.all([
                this.loadBikes(),
                this.loadTestimonials(),
                this.loadMessages()
            ]);
            this.loading = false;
        },
        
        async loadBikes() {
            if (!supabase) return;
            
            try {
                const { data: bikes, error } = await supabase
                    .from('bikes')
                    .select('*')
                    .order('created_at', { ascending: false });
                
                if (error) throw error;
                
                // Fetch first image for each bike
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
                console.error('Error loading bikes:', error);
            }
        },
        
        async loadTestimonials() {
            if (!supabase) return;
            
            try {
                const { data, error } = await supabase
                    .from('testimonials')
                    .select('*')
                    .order('created_at', { ascending: false });
                
                if (error) throw error;
                this.testimonials = data || [];
            } catch (error) {
                console.error('Error loading testimonials:', error);
            }
        },
        
        async loadMessages() {
            if (!supabase) return;
            
            try {
                const { data, error } = await supabase
                    .from('contact_messages')
                    .select('*')
                    .order('created_at', { ascending: false });
                
                if (error) throw error;
                this.messages = data || [];
            } catch (error) {
                console.error('Error loading messages:', error);
            }
        },
        
        // Bike CRUD
        openBikeModal() {
            this.editingBike = null;
            this.bikeForm = {
                title: '',
                model_year: new Date().getFullYear(),
                price: '',
                description: '',
                long_description: '',
                engine_cc: '',
                bhp: '',
                miles_run: '',
                number_of_owners: 1,
                insurance_validity: '',
                is_published: false,
                images: []
            };
            this.bikeModalOpen = true;
        },
        
        async editBike(bike) {
            this.editingBike = bike;
            this.bikeForm = {
                title: bike.title,
                model_year: bike.model_year,
                price: bike.price,
                description: bike.description,
                long_description: bike.long_description || '',
                engine_cc: bike.engine_cc || '',
                bhp: bike.bhp || '',
                miles_run: bike.miles_run || '',
                number_of_owners: bike.number_of_owners || 1,
                insurance_validity: bike.insurance_validity || '',
                is_published: bike.is_published,
                images: []
            };
            
            // Load existing images
            if (supabase) {
                const { data: images } = await supabase
                    .from('bike_images')
                    .select('*')
                    .eq('bike_id', bike.id);
                
                this.bikeForm.images = images || [];
            }
            
            this.bikeModalOpen = true;
        },
        
        closeBikeModal() {
            this.bikeModalOpen = false;
            this.editingBike = null;
        },
        
        async saveBike() {
            if (!supabase) return;
            
            this.savingBike = true;
            
            try {
                const bikeData = {
                    title: this.bikeForm.title,
                    model_year: parseInt(this.bikeForm.model_year),
                    price: parseFloat(this.bikeForm.price),
                    description: this.bikeForm.description,
                    long_description: this.bikeForm.long_description || null,
                    engine_cc: this.bikeForm.engine_cc ? parseInt(this.bikeForm.engine_cc) : null,
                    bhp: this.bikeForm.bhp ? parseInt(this.bikeForm.bhp) : null,
                    miles_run: this.bikeForm.miles_run ? parseInt(this.bikeForm.miles_run) : null,
                    number_of_owners: this.bikeForm.number_of_owners ? parseInt(this.bikeForm.number_of_owners) : null,
                    insurance_validity: this.bikeForm.insurance_validity || null,
                    is_published: this.bikeForm.is_published,
                    updated_at: new Date().toISOString()
                };
                
                let bikeId;
                
                if (this.editingBike) {
                    // Update existing bike
                    const { error } = await supabase
                        .from('bikes')
                        .update(bikeData)
                        .eq('id', this.editingBike.id);
                    
                    if (error) throw error;
                    bikeId = this.editingBike.id;
                } else {
                    // Create new bike
                    bikeData.created_at = new Date().toISOString();
                    const { data, error } = await supabase
                        .from('bikes')
                        .insert([bikeData])
                        .select()
                        .single();
                    
                    if (error) throw error;
                    bikeId = data.id;
                }
                
                // Handle image uploads
                for (const img of this.bikeForm.images) {
                    if (img.file) {
                        // Upload new image
                        const fileName = `${bikeId}/${Date.now()}-${img.file.name}`;
                        const { data: uploadData, error: uploadError } = await supabase.storage
                            .from('bike-images')
                            .upload(fileName, img.file);
                        
                        if (uploadError) {
                            console.error('Image upload error:', uploadError);
                            continue;
                        }
                        
                        // Get public URL
                        const { data: { publicUrl } } = supabase.storage
                            .from('bike-images')
                            .getPublicUrl(fileName);
                        
                        // Save image reference
                        await supabase
                            .from('bike_images')
                            .insert([{
                                bike_id: bikeId,
                                image_url: publicUrl
                            }]);
                    }
                }
                
                this.closeBikeModal();
                await this.loadBikes();
                showToast(this.editingBike ? 'Bike updated successfully' : 'Bike added successfully');
            } catch (error) {
                console.error('Error saving bike:', error);
                showToast('Failed to save bike', 'error');
            }
            
            this.savingBike = false;
        },
        
        async togglePublish(bike) {
            if (!supabase) return;
            
            try {
                const { error } = await supabase
                    .from('bikes')
                    .update({ is_published: !bike.is_published })
                    .eq('id', bike.id);
                
                if (error) throw error;
                
                bike.is_published = !bike.is_published;
                showToast(bike.is_published ? 'Bike published' : 'Bike unpublished');
            } catch (error) {
                console.error('Error toggling publish:', error);
                showToast('Failed to update status', 'error');
            }
        },
        
        async deleteBike(bike) {
            if (!confirm('Are you sure you want to delete this bike? This action cannot be undone.')) {
                return;
            }
            
            if (!supabase) return;
            
            try {
                // Delete images first
                await supabase
                    .from('bike_images')
                    .delete()
                    .eq('bike_id', bike.id);
                
                // Delete bike
                const { error } = await supabase
                    .from('bikes')
                    .delete()
                    .eq('id', bike.id);
                
                if (error) throw error;
                
                this.bikes = this.bikes.filter(b => b.id !== bike.id);
                showToast('Bike deleted successfully');
            } catch (error) {
                console.error('Error deleting bike:', error);
                showToast('Failed to delete bike', 'error');
            }
        },
        
        // Image handling
        handleImageSelect(event) {
            const files = Array.from(event.target.files);
            this.addImages(files);
        },
        
        handleImageDrop(event) {
            event.target.classList.remove('dragover');
            const files = Array.from(event.dataTransfer.files).filter(f => f.type.startsWith('image/'));
            this.addImages(files);
        },
        
        addImages(files) {
            for (const file of files) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    this.bikeForm.images.push({
                        file: file,
                        preview: e.target.result
                    });
                };
                reader.readAsDataURL(file);
            }
        },
        
        removeImage(index) {
            const img = this.bikeForm.images[index];
            if (img.id && supabase) {
                // Delete from database
                supabase
                    .from('bike_images')
                    .delete()
                    .eq('id', img.id)
                    .then(() => {
                        // Also delete from storage if needed
                    });
            }
            this.bikeForm.images.splice(index, 1);
        },
        
        // Testimonials
        openTestimonialModal() {
            this.testimonialForm = { customer_name: '', review: '' };
            this.testimonialModalOpen = true;
        },
        
        closeTestimonialModal() {
            this.testimonialModalOpen = false;
        },
        
        async saveTestimonial() {
            if (!supabase) return;
            
            this.savingTestimonial = true;
            
            try {
                const { error } = await supabase
                    .from('testimonials')
                    .insert([{
                        customer_name: this.testimonialForm.customer_name,
                        review: this.testimonialForm.review
                    }]);
                
                if (error) throw error;
                
                this.closeTestimonialModal();
                await this.loadTestimonials();
                showToast('Testimonial added successfully');
            } catch (error) {
                console.error('Error saving testimonial:', error);
                showToast('Failed to add testimonial', 'error');
            }
            
            this.savingTestimonial = false;
        },
        
        async deleteTestimonial(testimonial) {
            if (!confirm('Delete this testimonial?')) return;
            
            if (!supabase) return;
            
            try {
                const { error } = await supabase
                    .from('testimonials')
                    .delete()
                    .eq('id', testimonial.id);
                
                if (error) throw error;
                
                this.testimonials = this.testimonials.filter(t => t.id !== testimonial.id);
                showToast('Testimonial deleted');
            } catch (error) {
                console.error('Error deleting testimonial:', error);
                showToast('Failed to delete testimonial', 'error');
            }
        }
    };
}
