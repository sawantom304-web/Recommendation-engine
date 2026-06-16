#include <algorithm>
#include <chrono>
#include <iomanip>
#include <iostream>
#include <random>
#include <string>
#include <vector>

using namespace std;

struct RecommendationItem {
    int itemId;
    string title;
    string category;
    int clicks;
    double rating;
    int viewTime;
    int saveCount;
    int categoryMatch;
    double score;
};

struct SortMetrics {
    long long comparisons = 0;
    long long swaps = 0;
    long long pivots = 0;
};

double calcScore(const RecommendationItem& it) {
    return (it.clicks * 0.25)
         + (it.rating * 20 * 0.30)
         + (it.viewTime * 0.20)
         + (it.saveCount * 0.15)
         + (it.categoryMatch * 10 * 0.10);
}

bool higherRank(const RecommendationItem& a, const RecommendationItem& b) {
    if (a.score != b.score) return a.score > b.score;
    if (a.rating != b.rating) return a.rating > b.rating;
    return a.clicks > b.clicks;
}

int randomizedPartition(vector<RecommendationItem>& items, int low, int high,
                        SortMetrics& metrics, mt19937& rng) {
    uniform_int_distribution<int> dist(low, high);
    int pivotIndex = dist(rng);
    metrics.pivots++;

    swap(items[pivotIndex], items[high]);
    metrics.swaps++;

    RecommendationItem pivot = items[high];
    int boundary = low - 1;

    for (int scan = low; scan < high; scan++) {
        metrics.comparisons++;
        if (higherRank(items[scan], pivot)) {
            boundary++;
            swap(items[boundary], items[scan]);
            metrics.swaps++;
        }
    }

    swap(items[boundary + 1], items[high]);
    metrics.swaps++;
    return boundary + 1;
}

void randomizedQuickSort(vector<RecommendationItem>& items, int low, int high,
                         SortMetrics& metrics, mt19937& rng) {
    if (low < high) {
        int pivotPosition = randomizedPartition(items, low, high, metrics, rng);
        randomizedQuickSort(items, low, pivotPosition - 1, metrics, rng);
        randomizedQuickSort(items, pivotPosition + 1, high, metrics, rng);
    }
}

int main() {
    vector<RecommendationItem> items = {
        {101, "Gaming Laptop", "Product", 180, 4.8, 90, 35, 1, 0},
        {102, "DSA Tutorial Video", "Video", 150, 4.7, 120, 42, 1, 0},
        {103, "AI Article", "Article", 90, 4.2, 70, 15, 1, 0},
        {104, "Web Development Course", "Course", 130, 4.6, 100, 28, 1, 0},
        {105, "Phone Advertisement", "Advertisement", 80, 3.9, 45, 10, 0, 0},
        {106, "C++ DSA Masterclass", "Course", 170, 4.9, 140, 38, 1, 0},
        {107, "Sorting Algorithms Guide", "Article", 118, 4.5, 95, 22, 1, 0},
        {108, "Quick Sort Animation", "Video", 135, 4.4, 130, 30, 1, 0}
    };

    for (auto& item : items) {
        item.score = calcScore(item);
    }

    SortMetrics metrics;
    random_device rd;
    mt19937 rng(rd());

    auto start = chrono::high_resolution_clock::now();
    randomizedQuickSort(items, 0, static_cast<int>(items.size()) - 1, metrics, rng);
    auto end = chrono::high_resolution_clock::now();

    chrono::duration<double, milli> elapsed = end - start;

    cout << "Real-Time Recommendation Engine Ranking System\n";
    cout << "Algorithm: Randomized Quick Sort\n\n";
    cout << left << setw(6) << "Rank"
         << setw(8) << "ID"
         << setw(28) << "Title"
         << setw(16) << "Category"
         << right << setw(10) << "Score" << "\n";
    cout << string(68, '-') << "\n";

    for (size_t index = 0; index < items.size(); index++) {
        cout << left << setw(6) << index + 1
             << setw(8) << items[index].itemId
             << setw(28) << items[index].title
             << setw(16) << items[index].category
             << right << fixed << setprecision(2) << setw(10) << items[index].score
             << "\n";
    }

    cout << "\nComparisons: " << metrics.comparisons << "\n";
    cout << "Swaps: " << metrics.swaps << "\n";
    cout << "Pivot selections: " << metrics.pivots << "\n";
    cout << "Execution time: " << fixed << setprecision(4) << elapsed.count() << " ms\n";
    cout << "Average complexity: O(n log n)\n";
    cout << "Worst-case complexity: O(n^2)\n";
    cout << "Space complexity: O(log n) average recursion stack\n";

    return 0;
}
