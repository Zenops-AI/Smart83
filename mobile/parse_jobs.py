import json
import re

def parse_job_circular(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    jobs = []
    
    # Split by POST markers
    post_sections = re.split(r'POST \d+/\d+', content)
    
    for section in post_sections[1:]:  # Skip first section (header)
        job = {}
        
        # Extract job title and ref no
        title_match = re.search(r':\s*([A-Z\s\-/]+)\s+REF NO:\s*([\d/]+)', section)
        if title_match:
            job['title'] = title_match.group(1).strip()
            job['refNo'] = title_match.group(2).strip()
        
        # Extract directorate/centre
        centre_match = re.search(r'CENTRE\s*:\s*(.+?)(?=REQUIREMENTS|SALARY)', section, re.DOTALL)
        if centre_match:
            centre_text = centre_match.group(1).strip()
            job['centre'] = centre_text
            
            # Try to extract location
            location_match = re.search(r'(Gauteng|Western Cape|KwaZulu[- ]Natal|Eastern Cape|Northern Cape|Free State|Limpopo|Mpumalanga|North West)\s*\(([^)]+)\)', centre_text)
            if location_match:
                job['province'] = location_match.group(1).strip()
                job['city'] = location_match.group(2).strip()
        
        # Extract salary
        salary_match = re.search(r'SALARY\s*:\s*R\s*([\d\s]+)', section)
        if salary_match:
            salary_str = salary_match.group(1).replace(' ', '')
            try:
                job['salary'] = int(salary_str)
            except:
                job['salary'] = 0
        
        # Extract requirements
        req_match = re.search(r'REQUIREMENTS\s*:\s*(.+?)(?=DUTIES|ENQUIRIES)', section, re.DOTALL)
        if req_match:
            job['requirements'] = req_match.group(1).strip()[:500]  # Limit length
        
        # Extract duties
        duties_match = re.search(r'DUTIES\s*:\s*(.+?)(?=ENQUIRIES|POST|$)', section, re.DOTALL)
        if duties_match:
            job['duties'] = duties_match.group(1).strip()[:800]  # Limit length
        
        # Only add if we have minimum required fields
        if 'title' in job and 'refNo' in job:
            # Set defaults
            job.setdefault('province', 'Gauteng')
            job.setdefault('city', 'Pretoria')
            job.setdefault('salary', 500000)
            job.setdefault('centre', 'National Office')
            job.setdefault('requirements', 'Requirements not specified')
            job.setdefault('duties', 'Duties not specified')
            
            jobs.append(job)
    
    return jobs[:20]  # Return first 20 jobs

# Parse the file
jobs = parse_job_circular('/home/ubuntu/upload/pasted_content_2.txt')

# Output as JSON
print(json.dumps(jobs, indent=2))
