# Receipt Viewer

A modern, responsive web application for viewing and managing items from a PostgreSQL database with filtering, sorting, and dark mode support.

## Features

- 📊 **Sortable Table**: Sort by any column (ascending/descending)
- 🔍 **Filtering**: Filter on all columns except Cost
- 🌓 **Dark/Light Mode**: Toggle between themes with preference persistence
- 📱 **Mobile Responsive**: Optimized for desktop, tablet, and mobile devices
- 📅 **Date Formatting**: Clean YYYY-MM-DD date display
- 💾 **PostgreSQL Database**: Direct connection to your database

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL database
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd receipt-viewer
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

4. Edit `.env` file with your database credentials:
```env
DB_HOST=192.168.40.212
DB_PORT=6432
DB_NAME=mydatabase
DB_USER=user
DB_PASSWORD=password
PORT=3001
```

## Environment Configuration

The application uses different database connections for development and production:

### Development
- Uses `.env` file
- Default host: `192.168.40.212`
- Configure your development database settings in `.env`

### Production
- Uses `.env.production` file
- Default host: `localhost`
- Set `NODE_ENV=production` to use production settings

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | Database host address | `localhost` |
| `DB_PORT` | Database port | `6432` |
| `DB_NAME` | Database name | `mydatabase` |
| `DB_USER` | Database user | `user` |
| `DB_PASSWORD` | Database password | `password` |
| `PORT` | Server port | `3001` |

## Running the Application

### Development Mode

1. Start the backend server:
```bash
npm run server
```

2. In a new terminal, start the frontend:
```bash
npm run dev
```

3. Open your browser to `http://localhost:5173` (or the port shown in terminal)

### Production Mode

1. Build the frontend:
```bash
npm run build
```

2. Set production environment:
```bash
# On Windows
set NODE_ENV=production

# On Linux/Mac
export NODE_ENV=production
```

3. Start the server:
```bash
npm run server
```

## Database Schema

The application expects an `items` table with the following structure:
- `id` - Integer (Primary Key)
- `item_name` - String/Text
- `purchase_date` - Date/Timestamp
- `vendor` - String/Text
- `cost` - Numeric/Decimal

Example SQL to create the table:
```sql
CREATE TABLE items (
    id SERIAL PRIMARY KEY,
    item_name VARCHAR(255) NOT NULL,
    purchase_date TIMESTAMP NOT NULL,
    vendor VARCHAR(255),
    cost DECIMAL(10, 2)
);
```

## Usage

### Filtering
- Type in any filter input to search within that column
- Cost column does not have a filter (as per design)
- Filters work in real-time as you type

### Sorting
- Click on any column header to sort
- Click again to toggle between ascending/descending
- Visual indicators (▲/▼) show current sort direction

### Dark Mode
- Click the theme toggle button (🌙/☀️) in the top-right corner
- Your preference is saved automatically

## Technology Stack

### Frontend
- React 19
- Vite
- Modern CSS with CSS Variables

### Backend
- Node.js
- Express.js
- PostgreSQL (pg driver)
- dotenv for environment configuration

## Scripts

- `npm run dev` - Start Vite development server
- `npm run server` - Start Express backend server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Security Notes

- Never commit `.env` files to version control
- Use `.env.example` as a template
- Ensure `.env` is listed in `.gitignore`
- Use strong passwords for production databases
- Consider using connection pooling for production deployments

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.
