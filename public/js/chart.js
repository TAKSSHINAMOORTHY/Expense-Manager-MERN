// Initialize expense category chart
document.addEventListener('DOMContentLoaded', function() {
  const ctx = document.getElementById('categoryChart').getContext('2d');

  // Get chart data from EJS template
  const categoryLabels = JSON.parse('<%- JSON.stringify(categoryStats.map(stat => stat._id)) %>');
  const categoryData = JSON.parse('<%- JSON.stringify(categoryStats.map(stat => stat.total)) %>');

  // Create the chart
  const categoryChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
          labels: categoryLabels,
          datasets: [{
              data: categoryData,
              backgroundColor: [
                  '#FF6384', // Food
                  '#36A2EB', // Transport
                  '#FFCE56', // Entertainment
                  '#4BC0C0', // Bills
                  '#9966FF', // Shopping
                  '#FF9F40'  // Other
              ],
              borderWidth: 1
          }]
      },
      options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
              legend: {
                  position: 'right',
              },
              tooltip: {
                  callbacks: {
                      label: function(context) {
                          let label = context.label || '';
                          if (label) label += ': ';
                          label += '$' + context.raw.toFixed(2);
                          return label;
                      }
                  }
              }
          }
      }
  });
});
