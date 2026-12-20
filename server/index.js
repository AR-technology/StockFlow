const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Connect to local MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/stockflow');

// Schemas & Models
const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: 'admin' }
});
UserSchema.set('toJSON', { virtuals: true });
const UserModel = mongoose.model('User', UserSchema);

const CustomerSchema = new mongoose.Schema({
    name: { type: String, default: '' },
    person: { type: String, default: '' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    address: { type: String, default: '' },
    total_spent: { type: Number, default: 0 },
    status: { type: String, default: 'Active' }
});
CustomerSchema.set('toJSON', { virtuals: true });
const CustomerModel = mongoose.model('Customer', CustomerSchema);

const ProductSchema = new mongoose.Schema({
    name: { type: String, required: true },
    category: { type: String, default: '' },
    price: { type: Number, default: 0 },
    stock: { type: Number, default: 0 },
    description: { type: String, default: '' },
    image_url: { type: String, default: '' },
    status: { type: String, default: 'In Stock' }
});
ProductSchema.set('toJSON', { virtuals: true });
const ProductModel = mongoose.model('Product', ProductSchema);

const InvoiceSchema = new mongoose.Schema({
    client_name: { type: String, default: '' },
    total_amount: { type: Number, default: 0 },
    date: { type: Date, default: Date.now }
});
InvoiceSchema.set('toJSON', { virtuals: true });
const InvoiceModel = mongoose.model('Invoice', InvoiceSchema);

const ExpenseSchema = new mongoose.Schema({
    description: { type: String, default: '' },
    amount: { type: Number, default: 0 },
    date: { type: Date, default: Date.now }
});
ExpenseSchema.set('toJSON', { virtuals: true });
const ExpenseModel = mongoose.model('Expense', ExpenseSchema);

// Seed default admin user and sample data if database is empty
async function seedIfEmpty() {
    try {
        const userCount = await UserModel.countDocuments();
        if (userCount === 0) {
            await UserModel.create({ username: 'admin', password: 'admin', role: 'admin' });
        }

        const productCount = await ProductModel.countDocuments();
        if (productCount === 0) {
            await ProductModel.create({
                name: 'Wireless Keyboard',
                category: 'Electronics',
                price: 160,
                stock: 18,
                description: 'Compact mechanical wireless keyboard',
                image_url: '',
                status: 'In Stock'
            });
        }

        const customerCount = await CustomerModel.countDocuments();
        if (customerCount === 0) {
            await CustomerModel.create([
                { name: 'ABC Shop', person: 'ABC Person', phone: '03012345678', email: 'abc@gmail.com', address: 'abc road, vehari' },
                { name: 'DEF Shop', person: 'DEF Person', phone: '03098765432', email: 'def@gmail.com', address: 'def road, vehari' }
            ]);
        }
    } catch (err) {
        console.log('Seed error:', err.message);
    }
}

mongoose.connection.once('open', () => {
    console.log('✅ Connected to MongoDB (stockflow)');
    seedIfEmpty();
});

// Date helpers for charts
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getStartOfWeek(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    d.setDate(diff);
    d.setHours(0, 0, 0, 0);
    return d;
}

function getIsoWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

function formatHour(date) {
    const h = date.getHours();
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${hour12} ${suffix}`;
}

function formatDayMonth(date) {
    const day = String(date.getDate()).padStart(2, '0');
    return `${day} ${MONTHS[date.getMonth()]}`;
}

function isSameDay(a, b) {
    return a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate();
}

function filterByPeriod(rows, filter) {
    const now = new Date();
    const weekStart = getStartOfWeek(now);
    return rows.filter((row) => {
        const d = new Date(row.date);
        if (filter === 'today') return isSameDay(d, now);
        if (filter === 'week') return d >= weekStart && d <= now;
        if (filter === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        if (filter === 'year') return d.getFullYear() === now.getFullYear();
        return true;
    });
}

app.get('/health', (req, res) => {
    res.send({ status: 'ok', database: 'mongodb' });
});

// 1. LOGIN
app.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const users = await UserModel.find({ username, password });
        if (users.length > 0) return res.send(users);
        return res.send({ message: 'Wrong username/password' });
    } catch (err) {
        return res.send({ message: 'Database Error' });
    }
});

// 2. GET PRODUCTS
app.get('/products', async (req, res) => {
    try {
        const products = await ProductModel.find();
        res.send(products);
    } catch (err) {
        res.send([]);
    }
});

// 3. ADD PRODUCT
app.post('/add-product', async (req, res) => {
    try {
        const { name, category, price, stock, description, cost_price, image_url } = req.body;
        const existing = await ProductModel.findOne({ name });
        if (existing) {
            return res.send({ message: 'Error: Product already exists!', success: false });
        }

        await ProductModel.create({ name, category, price, stock, description, image_url });

        const totalCost = (parseFloat(cost_price) || 0) * (parseInt(stock, 10) || 0);
        if (totalCost > 0) {
            await ExpenseModel.create({ description: `Stock Purchase: ${name}`, amount: totalCost });
        }

        res.send({ message: 'Product & Expense saved!', success: true });
    } catch (err) {
        res.send({ message: 'Error: Image too large or Database error', success: false });
    }
});

// 4. UPDATE PRODUCT
app.post('/update-product', async (req, res) => {
    try {
        const { id, name, category, price, stock } = req.body;
        await ProductModel.findByIdAndUpdate(id, { name, category, price, stock });
        res.send({ message: 'Updated' });
    } catch (err) {
        res.send({ message: 'Update failed' });
    }
});

// 5. DELETE PRODUCT
app.post('/delete-product/:id', async (req, res) => {
    try {
        await ProductModel.findByIdAndDelete(req.params.id);
        res.send({ message: 'Deleted' });
    } catch (err) {
        res.send({ message: 'Delete failed' });
    }
});

// 6. CLIENTS ROUTES
app.get('/clients', async (req, res) => {
    try {
        const clients = await CustomerModel.find();
        res.send(clients);
    } catch (err) {
        res.send([]);
    }
});

app.post('/add-client', async (req, res) => {
    try {
        const { name, person, phone, email, address } = req.body;
        await CustomerModel.create({ name, person, phone, email, address });
        res.send({ message: 'Added' });
    } catch (err) {
        res.send({ message: 'Add failed' });
    }
});

app.post('/update-client', async (req, res) => {
    try {
        const { id, name, person, phone, email, address } = req.body;
        await CustomerModel.findByIdAndUpdate(id, { name, person, phone, email, address });
        res.send({ message: 'Updated' });
    } catch (err) {
        res.send({ message: 'Update failed' });
    }
});

app.post('/delete-client/:id', async (req, res) => {
    try {
        await CustomerModel.findByIdAndDelete(req.params.id);
        res.send({ message: 'Deleted' });
    } catch (err) {
        res.send({ message: 'Delete failed' });
    }
});

// 7. INVOICE & SALES
app.post('/add-invoice', async (req, res) => {
    try {
        const { client_name, total_amount, items } = req.body;
        await InvoiceModel.create({ client_name, total_amount });

        if (Array.isArray(items) && items.length > 0) {
            for (const item of items) {
                if (item.product && item.qty > 0) {
                    const prod = await ProductModel.findOne({ name: item.product });
                    if (prod) {
                        prod.stock = (Number(prod.stock) || 0) - Number(item.qty);
                        await prod.save();
                    }
                }
            }
        }

        res.send({ message: 'Invoice Saved & Stock Updated!' });
    } catch (err) {
        res.send({ message: 'Failed to save invoice' });
    }
});

app.get('/recent-sales', async (req, res) => {
    try {
        const sales = await InvoiceModel.find().sort({ date: -1 }).limit(5);
        res.send(sales);
    } catch (err) {
        res.send([]);
    }
});

// 8. DASHBOARD GRAPH
app.get('/sales-chart', async (req, res) => {
    try {
        const filter = req.query.filter || 'total';
        const data = await InvoiceModel.find().sort({ date: 1 });
        const filtered = filterByPeriod(data, filter);
        const grouped = new Map();

        for (const row of filtered) {
            const d = new Date(row.date);
            let key;
            if (filter === 'today') key = formatHour(d);
            else if (filter === 'week') key = DAYS[d.getDay()];
            else if (filter === 'month') key = formatDayMonth(d);
            else if (filter === 'year') key = MONTHS[d.getMonth()];
            else key = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;

            grouped.set(key, (grouped.get(key) || 0) + (Number(row.total_amount) || 0));
        }

        let result = Array.from(grouped, ([name, sales]) => ({ name, sales }));
        if (filter === 'total' && result.length > 12) {
            result = result.slice(-12);
        }
        res.send(result);
    } catch (err) {
        res.send([]);
    }
});

// 9. DASHBOARD STATS
app.get('/dashboard-stats', async (req, res) => {
    try {
        const filter = req.query.filter || 'total';
        const invoices = await InvoiceModel.find();
        const products = await ProductModel.find();
        const clientsCount = await CustomerModel.countDocuments();

        const filteredInvoices = filterByPeriod(invoices, filter);
        const revenue = filteredInvoices.reduce((sum, inv) => sum + (Number(inv.total_amount) || 0), 0);
        const stock = products.reduce((sum, prod) => sum + (Number(prod.stock) || 0), 0);

        res.send({ revenue, stock, clients: clientsCount });
    } catch (err) {
        res.send({ revenue: 0, stock: 0, clients: 0 });
    }
});

// 10. FINANCIAL REPORTS
app.get('/financial-stats', async (req, res) => {
    try {
        const filter = req.query.filter || 'monthly';
        const invoices = await InvoiceModel.find().sort({ date: 1 });
        const expenses = await ExpenseModel.find().sort({ date: 1 });

        const getBucketName = (dateStr) => {
            const d = new Date(dateStr);
            if (filter === 'daily') return formatDayMonth(d);
            if (filter === 'weekly') return `Week ${getIsoWeekNumber(d)}`;
            if (filter === 'yearly') return String(d.getFullYear());
            return MONTHS[d.getMonth()];
        };

        const mergedMap = new Map();
        let totalIncome = 0;
        let totalExpense = 0;

        for (const inv of invoices) {
            const amt = Number(inv.total_amount) || 0;
            totalIncome += amt;
            const name = getBucketName(inv.date);
            const entry = mergedMap.get(name) || { name, income: 0, expense: 0 };
            entry.income += amt;
            mergedMap.set(name, entry);
        }

        for (const exp of expenses) {
            const amt = Number(exp.amount) || 0;
            totalExpense += amt;
            const name = getBucketName(exp.date);
            const entry = mergedMap.get(name) || { name, income: 0, expense: 0 };
            entry.expense += amt;
            mergedMap.set(name, entry);
        }

        res.send({
            summary: {
                income: totalIncome,
                expense: totalExpense,
                profit: totalIncome - totalExpense
            },
            chart: Array.from(mergedMap.values())
        });
    } catch (err) {
        res.send({ summary: { income: 0, expense: 0, profit: 0 }, chart: [] });
    }
});

app.listen(3001, () => {
    console.log('SERVER RUNNING ON PORT 3001');
});
