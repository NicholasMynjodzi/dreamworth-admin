// ============================================================
// DREAMWORTH STORES — SYSTEM CONTROL SCRIPT
// Designed to prevent async engine freeze on mobile environments
// ============================================================

// 1. SUPABASE CONNECTION CONFIGURATION
const SUPABASE_URL = 'https://zonvswvskxkibefzbzoy.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpvbnZzd3Zza3hraWJlZnpiem95Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE2ODI1ODksImV4cCI6MjA5NzI1ODU4OX0.qsfZoVqgqhS3u4wbu3LNA2W9CKnp9iRwh3bDW3yOiaw';

var sb = null;

function initSupabase() {
    try {
        var client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        sb = client;
        console.log('✅ Connected to Dreamworth cloud network.');
    } catch (err) {
        console.error('❌ Supabase initialization failed:', err);
        alert('❌ Could not establish cloud connection. Please restart your preview.');
    }
}

// 2. MAIN APP FLOW (RUNS SAFELY ON DOMLOADED)
document.addEventListener('DOMContentLoaded', function () {

    // Boot up the database connections
    initSupabase();

    // VIEW DOM CONTAINERS
    var loginContainer  = document.querySelector('.admin-login-container');
    var masterHub       = document.querySelector('.admin-dashboard-container');
    var priceManager    = document.querySelector('.admin-manager-container');
    var addProductForm  = document.querySelector('.admin-form-container');
    var contactManager  = document.querySelector('.admin-contacts-container');
    var settingsManager = document.querySelector('.admin-settings-container');

    // UI BUTTONS AND CONTROLLERS
    var navRow1Btn  = document.getElementById('nav-row1-btn');
    var navRow2Btn  = document.getElementById('nav-row2-btn');
    var navRow3Btn  = document.getElementById('nav-row3-btn');
    var navRow4Btn  = document.getElementById('nav-row4-btn');
    
    var backBtnRow1 = document.querySelector('.back-btn-row1');
    var backBtnRow2 = document.querySelector('.back-btn-row2');
    var backBtnRow3 = document.querySelector('.back-btn-row3');
    var backBtnRow4 = document.querySelector('.back-btn-row4');

    // System Guard: Verify structure compiles clean
    var layoutElements = [loginContainer, masterHub, priceManager, addProductForm, contactManager, settingsManager,
                          navRow1Btn, navRow2Btn, navRow3Btn, navRow4Btn, 
                          backBtnRow1, backBtnRow2, backBtnRow3, backBtnRow4];
    for (var i = 0; i < layoutElements.length; i++) {
        if (!layoutElements[i]) {
            alert('❌ Warning: A layout structural element is missing inside your index.html.');
            return;
        }
    }

    // --------------------------------------------------------
    // 3. SECURE ROUTING SYSTEM
    // --------------------------------------------------------
    navRow1Btn.addEventListener('click', function () {
        masterHub.classList.add('hidden');
        priceManager.classList.remove('hidden');
        fetchLiveProducts();
    });

    navRow2Btn.addEventListener('click', function () {
        masterHub.classList.add('hidden');
        addProductForm.classList.remove('hidden');
    });

    navRow3Btn.addEventListener('click', function () {
        masterHub.classList.add('hidden');
        contactManager.classList.remove('hidden');
        fetchLiveContacts();
    });

    navRow4Btn.addEventListener('click', function () {
        masterHub.classList.add('hidden');
        settingsManager.classList.remove('hidden');
        fetchLiveSettings();
    });

    backBtnRow1.addEventListener('click', function () {
        priceManager.classList.add('hidden');
        masterHub.classList.remove('hidden');
    });

    backBtnRow2.addEventListener('click', function () {
        addProductForm.classList.add('hidden');
        masterHub.classList.remove('hidden');
    });

    backBtnRow3.addEventListener('click', function () {
        contactManager.classList.add('hidden');
        masterHub.classList.remove('hidden');
    });

    backBtnRow4.addEventListener('click', function () {
        settingsManager.classList.add('hidden');
        masterHub.classList.remove('hidden');
    });

    // --------------------------------------------------------
    // 4. SIGN-IN PROTOCOL
    // --------------------------------------------------------
    document.getElementById('execute-login-btn').addEventListener('click', function () {
        if (!sb) {
            alert('❌ Engine is offline. Refreshing parameters.');
            return;
        }

        var email    = document.getElementById('login-email').value.trim();
        var password = document.getElementById('login-password').value;

        if (!email || !password) {
            alert('⚠️ All credentials fields are required to authenticate.');
            return;
        }

       // alert('📡 Handshaking with Dreamworth credential vault...');

        sb.auth.signInWithPassword({ email: email, password: password })
            .then(function (result) {
                if (result.error) {
                    alert('🔒 Access Denied: ' + result.error.message);
                } else {
                   // alert('✅ Authentication Verified. Access Granted.');
                    loginContainer.classList.add('hidden');
                    masterHub.classList.remove('hidden');
                }
            })
            .catch(function (err) {
                alert('❌ Transmission Error: ' + err.message);
            });
    });

    // --------------------------------------------------------
    // 5. INVENTORY PIPELINE (Includes category & media upload)
    // --------------------------------------------------------
    document.getElementById('execute-upload-btn').addEventListener('click', function () {
        if (!sb) {
            alert('❌ Connection failed. Check network link.');
            return;
        }

        var name        = document.getElementById('product-name').value.trim();
        var priceRaw    = document.getElementById('product-price').value;
        var description = document.getElementById('product-desc').value.trim();
        var category    = document.getElementById('product-category').value;
        var imageInput  = document.getElementById('product-image');
        var file        = imageInput.files[0];

        if (!name || !priceRaw || !description || !category) {
            alert('⚠️ Complete all product details first.');
            return;
        }
        if (!file) {
            alert('❌ Please select an image for this item.');
            return;
        }

        var price           = parseFloat(priceRaw);
        var fileExt         = file.name.split('.').pop();
        var uniqueFileName  = Date.now() + '-' + name.replace(/\s+/g, '-').toLowerCase() + '.' + fileExt;

        alert('📡 Processing image assets and compiling database row...');

        sb.storage.from('products').upload(uniqueFileName, file)
            .then(function (uploadResult) {
                if (uploadResult.error) {
                    throw new Error('Image storage rejection: ' + uploadResult.error.message);
                }
                var urlData = sb.storage.from('products').getPublicUrl(uniqueFileName);
                var finalImageUrl = urlData.data.publicUrl;

                return sb.from('products').insert([{
                    name:        name,
                    price:       price,
                    description: description,
                    category:    category,
                    image_url:   finalImageUrl
                }]);
            })
            .then(function (insertResult) {
                if (insertResult.error) {
                    throw new Error('Catalog registration failed: ' + insertResult.error.message);
                }

                alert('🚀 Item published to storefront inventory catalog!');

                document.getElementById('product-name').value    = '';
                document.getElementById('product-price').value   = '';
                document.getElementById('product-desc').value    = '';
                document.getElementById('product-category').value = '';
                imageInput.value = '';

                addProductForm.classList.add('hidden');
                masterHub.classList.remove('hidden');
            })
            .catch(function (err) {
                alert('❌ Error: ' + err.message);
            });
    });

    // --------------------------------------------------------
    // 6. PRODUCT POPULATION SYSTEM (RENAME, PRICE & DELETE)
    // --------------------------------------------------------
    function fetchLiveProducts() {
        var listContainer = document.querySelector('.product-list');
        listContainer.innerHTML = '<p style="padding:24px;color:#8a8f98;">Compiling listings metadata...</p>';

        sb.from('products').select('*').order('id', { ascending: false })
            .then(function (result) {
                if (result.error) {
                    listContainer.innerHTML = '<p style="padding:24px;color:#ff4a4a;">Database error: ' + result.error.message + '</p>';
                    return;
                }

                var products = result.data;

                if (!products || products.length === 0) {
                    listContainer.innerHTML = '<p style="padding:24px;color:#8a8f98;">Storefront active list is clean and empty.</p>';
                    return;
                }

                listContainer.innerHTML = '';

                products.forEach(function (product) {
                    var itemRow = document.createElement('div');
                    itemRow.className = 'product-list-item';
                    
                    // Render interactive input box for live renaming alongside pricing modifications
                    itemRow.innerHTML =
                        '<div class="item-details" style="flex-grow: 1; max-width: 55%;">' +
                            '<img src="' + product.image_url + '" class="item-thumbnail" style="object-fit:cover;" ' +
                                'onerror="this.src=\'https://placehold.co/48x48/14161a/ffffff?text=📦\'">' +
                            '<div style="flex-grow: 1; width: 100%;">' +
                                '<input type="text" id="name-' + product.id + '" value="' + product.name + '" ' +
                                    'style="width:100%; font-size:14px; font-weight:600; background:none; border:none; border-bottom:1px solid transparent; color:#ffffff; padding:2px 0; outline:none;" ' +
                                    'onfocus="this.style.borderBottom=\'1px solid #2ec4b6\'" ' +
                                    'onblur="this.style.borderBottom=\'1px solid transparent\'">' +
                                '<p class="item-id">ID: #' + product.id + ' | ' +
                                    '<span style="text-transform:capitalize;color:#8a8f98;">' +
                                        (product.category || 'No Category') +
                                    '</span>' +
                                '</p>' +
                            '</div>' +
                        '</div>' +
                        '<div class="item-actions">' +
                            '<div class="price-input-wrapper">' +
                                '<span>ZK</span>' +
                                '<input type="number" class="price-edit-input" id="input-' + product.id + '" ' +
                                    'value="' + product.price + '" step="0.01">' +
                            '</div>' +
                            '<div style="display:flex; flex-direction:column; gap:4px;">' +
                                '<button class="save-price-btn" onclick="updateItemData(' + product.id + ')">Update</button>' +
                                '<button class="save-price-btn" style="background-color:#ff4a4a; color:#ffffff;" onclick="deleteItem(' + product.id + ')">Delete</button>' +
                            '</div>' +
                        '</div>';

                    listContainer.appendChild(itemRow);
                });
            })
            .catch(function (err) {
                listContainer.innerHTML = '<p style="padding:24px;color:#ff4a4a;">Connection failure: ' + err.message + '</p>';
            });
    }

    window.fetchLiveProducts = fetchLiveProducts;

    // Realtime renaming and pricing synchronization system
    window.updateItemData = function (productId) {
        if (!sb) { alert('❌ Storage engine not responding.'); return; }

        var nameInput = document.getElementById('name-' + productId);
        var priceInput = document.getElementById('input-' + productId);
        
        var newName  = nameInput.value.trim();
        var newPrice = parseFloat(priceInput.value);

        if (!newName) {
            alert('⚠️ Product name cannot be blank.');
            return;
        }
        if (isNaN(newPrice)) {
            alert('⚠️ Price field requires active numeric values.');
            return;
        }

        alert('📡 Updating storefront parameters...');

        sb.from('products').update({ name: newName, price: newPrice }).eq('id', productId)
            .then(function (result) {
                if (result.error) {
                    alert('❌ Database update rejected: ' + result.error.message);
                } else {
                    alert('🏷️ Product changes synchronized live!');
                    fetchLiveProducts();
                }
            })
            .catch(function (err) {
                alert('❌ Action error: ' + err.message);
            });
    };

    // Inventory Deletion Logic
    window.deleteItem = function (productId) {
        if (!sb) { alert('❌ Storage engine not responding.'); return; }

        var confirmDeletion = confirm("⚠️ Permanently remove this item from the storefront catalog? This cannot be undone.");
        if (!confirmDeletion) return;

        alert('📡 Deleting entry from databases...');

        sb.from('products').delete().eq('id', productId)
            .then(function (result) {
                if (result.error) {
                    alert('❌ Deletion failed: ' + result.error.message);
                } else {
                    alert('🗑️ Item permanently removed.');
                    fetchLiveProducts();
                }
            })
            .catch(function (err) {
                alert('❌ Action error: ' + err.message);
            });
    };

    // --------------------------------------------------------
    // 7. INBOX READ SYSTEM (CUSTOMER CONTACTS & CRM UPGRADE)
    // --------------------------------------------------------
    function fetchLiveContacts() {
        var listContainer = document.querySelector('.contact-list');
        listContainer.innerHTML = '<p style="padding:24px;color:#8a8f98;">Gathering customer feedback mailbag...</p>';

        sb.from('contacts').select('*').order('created_at', { ascending: false })
            .then(function (result) {
                if (result.error) {
                    listContainer.innerHTML = '<p style="padding:24px;color:#ff4a4a;">Connection Error: ' + result.error.message + '</p>';
                    return;
                }

                var contacts = result.data;

                if (!contacts || contacts.length === 0) {
                    listContainer.innerHTML = '<p style="padding:24px;color:#8a8f98;">No new messages or client queries inside your inbox.</p>';
                    return;
                }

                listContainer.innerHTML = '';

                contacts.forEach(function (contact) {
                    var dateStr = new Date(contact.created_at).toLocaleDateString(undefined, {
                        month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'
                    });

                    // CRM Logic: Check status and assign colors
                    var isResolved = contact.status === 'Resolved';
                    var badgeColor = isResolved ? '#2ec4b6' : '#ff4a4a'; // Teal for resolved, Red for new

                    var item = document.createElement('div');
                    item.className = 'dashboard-row';
                    item.style.marginBottom = '16px';
                    item.style.border = '1px solid #22252a';
                    item.style.backgroundColor = '#14161a';
                    item.style.padding = '18px';
                    item.style.borderRadius = '8px';

                    item.innerHTML = 
                        '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">' +
                            '<span style="font-size: 10px; background: ' + badgeColor + '15; color: ' + badgeColor + '; padding: 4px 10px; border-radius: 4px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; border: 1px solid ' + badgeColor + '30;">' +
                                (contact.status || 'New') +
                            '</span>' +
                            (!isResolved ? 
                                '<button onclick="resolveMessage(' + contact.id + ')" style="background: transparent; border: 1px solid #2ec4b6; color: #2ec4b6; font-size: 11px; font-weight: 600; padding: 6px 12px; border-radius: 6px; cursor: pointer; transition: all 0.2s;">Mark Resolved</button>' 
                                : '<span style="font-size: 12px; color: #8a8f98;">Archived</span>'
                            ) +
                        '</div>' +
                        '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">' +
                            '<h4 style="color:#ffffff; margin:0; font-size:16px;">' + contact.name + '</h4>' +
                            '<span style="font-size:11px; color:#8a8f98;">' + dateStr + '</span>' +
                        '</div>' +
                        '<p style="color:#2ec4b6; margin:0 0 10px 0; font-size:12px; font-weight:500;">Email: ' + contact.email + '</p>' +
                        '<p style="color:#e1e4ea; font-size:14px; line-height:1.6; margin:0; background: #0a0b0d; padding: 14px; border-radius: 8px; border-left: 3px solid ' + badgeColor + '; font-style: italic;">"' + contact.message + '"</p>';
                    
                    listContainer.appendChild(item);
                });
            })
            .catch(function (err) {
                listContainer.innerHTML = '<p style="padding:24px;color:#ff4a4a;">Mail client error: ' + err.message + '</p>';
            });
    }

    // CRM Logic: Database update for resolving messages
    window.resolveMessage = function(messageId) {
        if (!sb) { alert('❌ Storage engine not responding.'); return; }

        sb.from('contacts')
          .update({ status: 'Resolved' })
          .eq('id', messageId)
          .then(function (result) {
              if (result.error) throw result.error;
              fetchLiveContacts(); // Soft re-fetch to animate visual changes instantly!
          })
          .catch(function (err) {
              alert("❌ Action blocked by database layer: " + err.message);
          });
    };

    // --------------------------------------------------------
    // 8. CONTACT CHANNELS MANAGER
    // --------------------------------------------------------
    function fetchLiveSettings() {
        if (!sb) return;
        
        console.log('📡 Retrieving contact settings...');

        // Fetch row ID 1 which houses the single settings record
        sb.from('settings').select('*').eq('id', 1).maybeSingle()
            .then(function (result) {
                if (result.error) {
                    console.error('Settings fetch failure:', result.error.message);
                    return;
                }
                
                var data = result.data;
                if (data) {
                    document.getElementById('setting-whatsapp').value = data.whatsapp || '';
                    document.getElementById('setting-instagram').value = data.instagram || '';
                    document.getElementById('setting-tiktok').value = data.tiktok || '';
                    document.getElementById('setting-facebook').value = data.facebook || '';
                    document.getElementById('setting-phone').value = data.phone || '';
                    document.getElementById('setting-email').value = data.email || '';
                }
            })
            .catch(function (err) {
                console.error('Settings read error:', err.message);
            });
    }

    document.getElementById('execute-settings-btn').addEventListener('click', function () {
        if (!sb) {
            alert('❌ Database engine is offline.');
            return;
        }

        var whatsapp  = document.getElementById('setting-whatsapp').value.trim();
        var instagram = document.getElementById('setting-instagram').value.trim();
        var tiktok    = document.getElementById('setting-tiktok').value.trim();
        var facebook  = document.getElementById('setting-facebook').value.trim();
        var phone     = document.getElementById('setting-phone').value.trim();
        var email     = document.getElementById('setting-email').value.trim();

        alert('📡 Syncing social handles to live database...');

        sb.from('settings').upsert({
            id: 1, // Retain standard static identifier row
            whatsapp: whatsapp,
            instagram: instagram,
            tiktok: tiktok,
            facebook: facebook,
            phone: phone,
            email: email
        })
        .then(function (result) {
            if (result.error) {
                alert('❌ Sync failed: ' + result.error.message);
            } else {
                alert('⚙️ Store settings updated and synchronized!');
                backBtnRow4.click(); // Take user back to the main admin screen
            }
        })
        .catch(function (err) {
            alert('❌ Network synchronization error: ' + err.message);
        });
    });

}); // end DOMContentLoaded
