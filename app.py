# from flask import Flask, render_template, request, jsonify
# import json
# import os
# from datetime import datetime
# import uuid

# app = Flask(__name__)

# # Ensure data directory exists
# if not os.path.exists('data'):
#     os.makedirs('data')

# # Sample products data
# PRODUCTS = [
#     {
#         "id": 1,
#         "name": "Premium Wireless Headphones",
#         "price": 199.99,
#         "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop",
#         "category": "Electronics",
#         "description": "High-quality wireless headphones with noise cancellation"
#     },
#     {
#         "id": 2,
#         "name": "Smart Fitness Watch",
#         "price": 299.99,
#         "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop",
#         "category": "Electronics",
#         "description": "Advanced fitness tracking with heart rate monitor"
#     },
#     {
#         "id": 3,
#         "name": "Organic Coffee Beans",
#         "price": 24.99,
#         "image": "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=300&h=300&fit=crop",
#         "category": "Food",
#         "description": "Premium organic coffee beans, freshly roasted"
#     },
#     {
#         "id": 4,
#         "name": "Yoga Mat Pro",
#         "price": 79.99,
#         "image": "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=300&h=300&fit=crop",
#         "category": "Sports",
#         "description": "Professional grade yoga mat with superior grip"
#     },
#     {
#         "id": 5,
#         "name": "Designer Sunglasses",
#         "price": 149.99,
#         "image": "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=300&h=300&fit=crop",
#         "category": "Fashion",
#         "description": "Stylish designer sunglasses with UV protection"
#     },
#     {
#         "id": 6,
#         "name": "Wireless Charging Pad",
#         "price": 49.99,
#         "image": "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=300&h=300&fit=crop",
#         "category": "Electronics",
#         "description": "Fast wireless charging pad compatible with all devices"
#     },
#     {
#         "id": 7,
#         "name": "Ceramic Plant Pot",
#         "price": 34.99,
#         "image": "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=300&h=300&fit=crop",
#         "category": "Home",
#         "description": "Beautiful handcrafted ceramic pot for indoor plants"
#     },
#     {
#         "id": 8,
#         "name": "Bluetooth Speaker",
#         "price": 89.99,
#         "image": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=300&h=300&fit=crop",
#         "category": "Electronics",
#         "description": "Portable bluetooth speaker with excellent sound quality"
#     },
#     {
#         "id": 9,
#         "name": "Kitchen Knife Set",
#         "price": 129.99,
#         "image": "https://images.unsplash.com/photo-1594736797933-d0cce2473a8d?w=300&h=300&fit=crop",
#         "category": "Kitchen",
#         "description": "Professional chef knife set with wooden block"
#     },
#     {
#         "id": 10,
#         "name": "Memory Foam Pillow",
#         "price": 59.99,
#         "image": "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=300&h=300&fit=crop",
#         "category": "Home",
#         "description": "Ergonomic memory foam pillow for better sleep"
#     }
# ]

# def load_interactions():
#     """Load existing interactions from JSON file"""
#     filepath = 'data/user_interactions.json'
#     if os.path.exists(filepath):
#         try:
#             with open(filepath, 'r') as f:
#                 return json.load(f)
#         except:
#             return {"sessions": []}
#     return {"sessions": []}

# def save_interactions(data):
#     """Save interactions to JSON file"""
#     filepath = 'data/user_interactions.json'
#     with open(filepath, 'w') as f:
#         json.dump(data, f, indent=2)

# @app.route('/api/products')
# def get_products():
#     """Get all products"""
#     return jsonify(PRODUCTS)

# @app.route('/')
# def index():
#     """Main page route"""
#     return render_template('index.html', products=PRODUCTS)

# @app.route('/api/track', methods=['POST'])
# def track_interaction():
#     """Track user interactions"""
#     try:
#         data = request.json
#         interactions = load_interactions()
        
#         # Add timestamp and unique ID
#         data['timestamp'] = datetime.now().isoformat()
#         data['id'] = str(uuid.uuid4())
        
#         # Find or create session
#         session_id = data.get('session_id', 'default')
#         session_found = False
        
#         for session in interactions['sessions']:
#             if session['session_id'] == session_id:
#                 session['interactions'].append(data)
#                 session_found = True
#                 break
        
#         if not session_found:
#             interactions['sessions'].append({
#                 'session_id': session_id,
#                 'start_time': datetime.now().isoformat(),
#                 'interactions': [data]
#             })
        
#         save_interactions(interactions)
#         return jsonify({'status': 'success'})
    
#     except Exception as e:
#         return jsonify({'status': 'error', 'message': str(e)}), 500

# @app.route('/api/interactions')
# def get_interactions():
#     """Get all tracked interactions"""
#     interactions = load_interactions()
#     return jsonify(interactions)

# @app.route('/api/analytics')
# def get_analytics():
#     """Get analytics summary"""
#     interactions = load_interactions()
#     analytics = {
#         'total_sessions': len(interactions['sessions']),
#         'total_interactions': 0,
#         'product_clicks': {},
#         'product_hovers': {},
#         'average_hover_time': {},
#         'most_viewed_products': [],
#         'product_names': {}  # Add product names mapping
#     }
    
#     # Create product names mapping
#     for product in PRODUCTS:
#         analytics['product_names'][str(product['id'])] = product['name']
    
#     for session in interactions['sessions']:
#         analytics['total_interactions'] += len(session['interactions'])
        
#         for interaction in session['interactions']:
#             if interaction['type'] == 'click' and 'product_id' in interaction:
#                 product_id = str(interaction['product_id'])
#                 product_name = analytics['product_names'].get(product_id, f'Product {product_id}')
#                 analytics['product_clicks'][product_name] = analytics['product_clicks'].get(product_name, 0) + 1
            
#             elif interaction['type'] == 'hover' and 'product_id' in interaction:
#                 product_id = str(interaction['product_id'])
#                 product_name = analytics['product_names'].get(product_id, f'Product {product_id}')
#                 duration = interaction.get('duration', 0)
                
#                 if product_name not in analytics['product_hovers']:
#                     analytics['product_hovers'][product_name] = {'count': 0, 'total_time': 0}
                
#                 analytics['product_hovers'][product_name]['count'] += 1
#                 analytics['product_hovers'][product_name]['total_time'] += duration
    
#     # Calculate average hover times
#     for product_name, data in analytics['product_hovers'].items():
#         if data['count'] > 0:
#             analytics['average_hover_time'][product_name] = round(data['total_time'] / data['count'], 2)
    
#     # Calculate most viewed products (based on hover count + click count)
#     product_views = {}
#     for product_name, data in analytics['product_hovers'].items():
#         product_views[product_name] = data['count']
    
#     for product_name, clicks in analytics['product_clicks'].items():
#         product_views[product_name] = product_views.get(product_name, 0) + clicks
    
#     # Sort and get top 5 most viewed
#     analytics['most_viewed_products'] = sorted(
#         [{'name': name, 'views': views} for name, views in product_views.items()],
#         key=lambda x: x['views'],
#         reverse=True
#     )[:5]
    
#     # Ensure no empty values
#     if not analytics['product_clicks']:
#         analytics['product_clicks'] = {'No clicks yet': 0}
#     if not analytics['product_hovers']:
#         analytics['product_hovers'] = {'No hovers yet': {'count': 0, 'total_time': 0}}
#     if not analytics['average_hover_time']:
#         analytics['average_hover_time'] = {'No hover data': 0}
#     if not analytics['most_viewed_products']:
#         analytics['most_viewed_products'] = [{'name': 'No views yet', 'views': 0}]
    
#     return jsonify(analytics)

# if __name__ == '__main__':
#     app.run(debug=True, port=5000)


from flask import Flask, render_template, request, jsonify
import json
import os
from datetime import datetime
import uuid

app = Flask(__name__)

# Ensure data directory exists
if not os.path.exists('data'):
    os.makedirs('data')

# Sample products data
# PRODUCTS = [
#     {
#         "id": 1,
#         "name": "Premium Wireless Headphones",
#         "price": 199.99,
#         "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop",
#         "category": "Electronics",
#         "description": "High-quality wireless headphones with noise cancellation"
#     },
#     {
#         "id": 2,
#         "name": "Smart Fitness Watch",
#         "price": 299.99,
#         "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop",
#         "category": "Electronics",
#         "description": "Advanced fitness tracking with heart rate monitor"
#     },
#     {
#         "id": 3,
#         "name": "Organic Coffee Beans",
#         "price": 24.99,
#         "image": "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=300&h=300&fit=crop",
#         "category": "Food",
#         "description": "Premium organic coffee beans, freshly roasted"
#     },
#     {
#         "id": 4,
#         "name": "Yoga Mat Pro",
#         "price": 79.99,
#         "image": "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=300&h=300&fit=crop",
#         "category": "Sports",
#         "description": "Professional grade yoga mat with superior grip"
#     },
#     {
#         "id": 5,
#         "name": "Designer Sunglasses",
#         "price": 149.99,
#         "image": "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=300&h=300&fit=crop",
#         "category": "Fashion",
#         "description": "Stylish designer sunglasses with UV protection"
#     },
#     {
#         "id": 6,
#         "name": "Wireless Charging Pad",
#         "price": 49.99,
#         "image": "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=300&h=300&fit=crop",
#         "category": "Electronics",
#         "description": "Fast wireless charging pad compatible with all devices"
#     },
#     {
#         "id": 7,
#         "name": "Ceramic Plant Pot",
#         "price": 34.99,
#         "image": "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=300&h=300&fit=crop",
#         "category": "Home",
#         "description": "Beautiful handcrafted ceramic pot for indoor plants"
#     },
#     {
#         "id": 8,
#         "name": "Bluetooth Speaker",
#         "price": 89.99,
#         "image": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=300&h=300&fit=crop",
#         "category": "Electronics",
#         "description": "Portable bluetooth speaker with excellent sound quality"
#     },
#     {
#         "id": 9,
#         "name": "Kitchen Knife Set",
#         "price": 129.99,
#         "image": "https://images.unsplash.com/photo-1594736797933-d0cce2473a8d?w=300&h=300&fit=crop",
#         "category": "Kitchen",
#         "description": "Professional chef knife set with wooden block"
#     },
#     {
#         "id": 10,
#         "name": "Memory Foam Pillow",
#         "price": 59.99,
#         "image": "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=300&h=300&fit=crop",
#         "category": "Home",
#         "description": "Ergonomic memory foam pillow for better sleep"
#     }
# ]
# In PRODUCTS array, add tags field to each product:

PRODUCTS =[
    {
    "id": 1,
    "name": "Premium Wireless Headphones",
    "price": 199.99,
    "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop",
    "category": "Electronics",
    "description": "High-quality wireless headphones with noise cancellation",
    "tags": ["premium", "good", "wireless", "noise-cancellation"]
},
{
    "id": 2,
    "name": "Smart Fitness Watch",
    "price": 299.99,
    "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop",
    "category": "Electronics",
    "description": "Advanced fitness tracking with heart rate monitor",
    "tags": ["premium", "good", "fitness", "smart"]
},
{
    "id": 3,
    "name": "Organic Coffee Beans",
    "price": 24.99,
    "image": "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=300&h=300&fit=crop",
    "category": "Food",
    "description": "Premium organic coffee beans, freshly roasted",
    "tags": ["budget friendly", "organic", "good", "fresh"]
},
{
    "id": 4,
    "name": "Yoga Mat Pro",
    "price": 79.99,
    "image": "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=300&h=300&fit=crop",
    "category": "Sports",
    "description": "Professional grade yoga mat with superior grip",
    "tags": ["moderate", "professional", "sports", "good"]
},
{
    "id": 5,
    "name": "Designer Sunglasses",
    "price": 149.99,
    "image": "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=300&h=300&fit=crop",
    "category": "Fashion",
    "description": "Stylish designer sunglasses with UV protection",
    "tags": ["moderate", "designer", "fashion", "good"]
},
{
    "id": 6,
    "name": "Wireless Charging Pad",
    "price": 49.99,
    "image": "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=300&h=300&fit=crop",
    "category": "Electronics",
    "description": "Fast wireless charging pad compatible with all devices",
    "tags": ["budget friendly", "wireless", "convenient", "good"]
},
{
    "id": 7,
    "name": "Ceramic Plant Pot",
    "price": 34.99,
    "image": "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=300&h=300&fit=crop",
    "category": "Home",
    "description": "Beautiful handcrafted ceramic pot for indoor plants",
    "tags": ["budget friendly", "handcrafted", "home decor", "good"]
},
{
    "id": 8,
    "name": "Bluetooth Speaker",
    "price": 89.99,
    "image": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=300&h=300&fit=crop",
    "category": "Electronics",
    "description": "Portable bluetooth speaker with excellent sound quality",
    "tags": ["moderate", "portable", "bluetooth", "good"]
},
{
    "id": 9,
    "name": "Kitchen Knife Set",
    "price": 129.99,
    "image": "https://images.unsplash.com/photo-1594736797933-d0cce2473a8d?w=300&h=300&fit=crop",
    "category": "Kitchen",
    "description": "Professional chef knife set with wooden block",
    "tags": ["moderate", "professional", "kitchen", "good"]
},
{
    "id": 10,
    "name": "Memory Foam Pillow",
    "price": 59.99,
    "image": "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=300&h=300&fit=crop",
    "category": "Home",
    "description": "Ergonomic memory foam pillow for better sleep",
    "tags": ["budget friendly", "comfort", "sleep", "good"]
}
]
def load_interactions():
    """Load existing interactions from JSON file"""
    filepath = 'data/user_interactions.json'
    if os.path.exists(filepath):
        try:
            with open(filepath, 'r') as f:
                return json.load(f)
        except:
            return {"sessions": []}
    return {"sessions": []}

def save_interactions(data):
    """Save interactions to JSON file"""
    filepath = 'data/user_interactions.json'
    with open(filepath, 'w') as f:
        json.dump(data, f, indent=2)

@app.route('/api/products')
def get_products():
    """Get all products"""
    return jsonify(PRODUCTS)

@app.route('/')
def index():
    """Main page route"""
    return render_template('index.html', products=PRODUCTS)

@app.route('/api/track', methods=['POST'])
def track_interaction():
    """Track user interactions"""
    try:
        data = request.json
        interactions = load_interactions()
        
        # Add timestamp and unique ID
        data['timestamp'] = datetime.now().isoformat()
        data['id'] = str(uuid.uuid4())
        
        # Find or create session
        session_id = data.get('session_id', 'default')
        session_found = False
        
        for session in interactions['sessions']:
            if session['session_id'] == session_id:
                session['interactions'].append(data)
                session_found = True
                break
        
        if not session_found:
            interactions['sessions'].append({
                'session_id': session_id,
                'start_time': datetime.now().isoformat(),
                'interactions': [data]
            })
        
        save_interactions(interactions)
        return jsonify({'status': 'success'})
    
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/interactions')
def get_interactions():
    """Get all tracked interactions"""
    interactions = load_interactions()
    return jsonify(interactions)

@app.route('/api/analytics')
def get_analytics():
    """Get analytics summary"""
    interactions = load_interactions()
    analytics = {
        'total_sessions': len(interactions['sessions']),
        'total_interactions': 0,
        'product_clicks': {},
        'product_hovers': {},
        'average_hover_time': {},
        'most_viewed_products': [],
        'product_names': {}  # Add product names mapping
    }
    
    # Create product names mapping
    for product in PRODUCTS:
        analytics['product_names'][str(product['id'])] = product['name']
    
    for session in interactions['sessions']:
        analytics['total_interactions'] += len(session['interactions'])
        
        for interaction in session['interactions']:
            if interaction['type'] == 'click' and 'product_id' in interaction:
                product_id = str(interaction['product_id'])
                product_name = analytics['product_names'].get(product_id, f'Product {product_id}')
                analytics['product_clicks'][product_name] = analytics['product_clicks'].get(product_name, 0) + 1
            
            elif interaction['type'] == 'hover' and 'product_id' in interaction:
                product_id = str(interaction['product_id'])
                product_name = analytics['product_names'].get(product_id, f'Product {product_id}')
                duration = interaction.get('duration', 0)
                
                if product_name not in analytics['product_hovers']:
                    analytics['product_hovers'][product_name] = {'count': 0, 'total_time': 0}
                
                analytics['product_hovers'][product_name]['count'] += 1
                analytics['product_hovers'][product_name]['total_time'] += duration
    
    # Calculate average hover times
    for product_name, data in analytics['product_hovers'].items():
        if data['count'] > 0:
            analytics['average_hover_time'][product_name] = round(data['total_time'] / data['count'], 2)
    
    # Calculate most viewed products (based on hover count + click count)
    product_views = {}
    for product_name, data in analytics['product_hovers'].items():
        product_views[product_name] = data['count']
    
    for product_name, clicks in analytics['product_clicks'].items():
        product_views[product_name] = product_views.get(product_name, 0) + clicks
    
    # Sort and get top 5 most viewed
    analytics['most_viewed_products'] = sorted(
        [{'name': name, 'views': views} for name, views in product_views.items()],
        key=lambda x: x['views'],
        reverse=True
    )[:5]
    
    # Ensure no empty values
    if not analytics['product_clicks']:
        analytics['product_clicks'] = {'No clicks yet': 0}
    if not analytics['product_hovers']:
        analytics['product_hovers'] = {'No hovers yet': {'count': 0, 'total_time': 0}}
    if not analytics['average_hover_time']:
        analytics['average_hover_time'] = {'No hover data': 0}
    if not analytics['most_viewed_products']:
        analytics['most_viewed_products'] = [{'name': 'No views yet', 'views': 0}]
    
    return jsonify(analytics)

if __name__ == '__main__':
    app.run(debug=True, port=5000)